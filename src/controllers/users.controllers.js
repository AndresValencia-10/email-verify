import bcrypt from 'bcrypt';
import crypto from 'crypto';
import jwt from 'jsonwebtoken';
import { catchError } from '../middlewares/catchError.js';
import User from '../models/user.model.js';
import { sendEmail } from '../mails/mailer.js';
import EmailCode from '../models/emailcode.model.js';
import { env } from '../config/env.js';

export const getAll = catchError(async (req, res) => {
	const results = await User.findAll();
	return res.json(results);
});

export const create = catchError(async (req, res) => {
	const { password, email, firstName, lastName, frontBaseUrl, ...rest } =
		req.body;

	const hashedPassword = await bcrypt.hash(password, 10);

	const user = await User.create({
		email,
		firstName,
		lastName,
		password: hashedPassword,
		...rest,
	});

	const code = crypto.randomBytes(32).toString('hex');

	await EmailCode.create({
		code,
		userId: user.id,
	});

	const link = `${frontBaseUrl}/${code}`;

	await sendEmail({
		to: email,
		subject: 'Bienvenido a nuestra plataforma',
		html: `
      <h1>Hola ${firstName} ${lastName}!</h1>
      <p>Gracias por registrarte en nuestra plataforma. Estamos encantados de tenerte con nosotros.</p>
      <p>Por favor, verifica tu correo electrónico haciendo clic en el siguiente enlace:</p>
      <a href="${link}">Verificar correo electrónico</a>
      <p>${link}</p>
      <p>Si tienes alguna pregunta o necesitas ayuda, no dudes en contactarnos.</p>
      <p>¡Disfruta de tu experiencia!</p>
      <p>Saludos cordiales,<br/>El equipo AndresVM's</p>
      `,
	});

	return res
		.status(201)
		.json({ message: 'Usuario creado correctamente', user });
});

export const login = catchError(async (req, res) => {
	const { email, password } = req.body;

	const existingUser = await User.findOne({ where: { email } });
	if (!existingUser)
		return res.status(401).json({ message: 'Credenciales no válidas' });

	const isValid = await bcrypt.compare(password, existingUser.password);
	if (!isValid)
		return res.status(401).json({ message: 'Credenciales no válidas' });

	if (!existingUser.isVerified)
		return res.status(401).json({ message: 'Usuario no verificado' });

	const token = jwt.sign({ user: existingUser }, env.SECRET_KEY, {
		expiresIn: env.EXPIRE_IN,
	});

	return res.json({
		message: 'Login correcto',
		token,
		user: existingUser,
	});
});

export const getOne = catchError(async (req, res) => {
	const { id } = req.params;
	const result = await User.findByPk(id);
	if (!result) return res.sendStatus(404);
	return res.json(result);
});

export const remove = catchError(async (req, res) => {
	const { id } = req.params;
	await User.destroy({ where: { id } });
	return res.sendStatus(204);
});

export const update = catchError(async (req, res) => {
	const { id } = req.params;
	const { password, ...rest } = req.body;
	const result = await User.update(
		{ ...rest },
		{ where: { id }, returning: true },
	);
	if (result[0] === 0) return res.sendStatus(404);
	return res.json(result[1][0]);
});

export const verifyEmail = catchError(async (req, res) => {
	const { code } = req.params;

	const emailCode = await EmailCode.findOne({ where: { code } });
	if (!emailCode) return res.status(401).json({ message: 'Código no válido' });

	const user = await User.update(
		{ isVerified: true },
		{ where: { id: emailCode.userId }, returning: true },
	);

	await emailCode.destroy();
	res.json({ message: 'Correo verificado correctamente', user: user[1][0] });
});

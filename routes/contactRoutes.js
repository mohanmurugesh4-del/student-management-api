const express = require('express');
const { body, validationResult } = require('express-validator');
const nodemailer = require('nodemailer');

const ContactMessage = require('../models/ContactMessage');

const router = express.Router();

// Gmail email configuration
const transporter = nodemailer.createTransport({
    host: 'smtp.gmail.com',
    port: 465,
    secure: true,
    auth: {
        user: process.env.EMAIL_USER,
        pass: process.env.EMAIL_PASS
    }
});

router.post(
    '/',
    [
        body('name')
            .trim()
            .notEmpty()
            .withMessage('Name is required')
            .isLength({ max: 100 })
            .withMessage('Name is too long'),

        body('email')
            .trim()
            .isEmail()
            .withMessage('Enter a valid email')
            .isLength({ max: 254 })
            .withMessage('Email is too long'),

        body('message')
            .trim()
            .notEmpty()
            .withMessage('Message is required')
            .isLength({ max: 2000 })
            .withMessage('Message must be under 2000 characters')
    ],
    async (req, res) => {
        try {
            const errors = validationResult(req);

            if (!errors.isEmpty()) {
                return res.status(400).json({
                    success: false,
                    errors: errors.array()
                });
            }

            // Save message in MongoDB
            const contactMessage = new ContactMessage({
                name: req.body.name,
                email: req.body.email,
                message: req.body.message
            });

            await contactMessage.save();

            // Send email notification
            await transporter.sendMail({
                from: process.env.EMAIL_USER,
                to: process.env.EMAIL_TO,
                replyTo: req.body.email,
                subject: `New Portfolio Message from ${req.body.name}`,
                text: `
Name: ${req.body.name}
Email: ${req.body.email}

Message:
${req.body.message}
                `
            });

            res.status(201).json({
                success: true,
                message: 'Your message has been sent successfully!'
            });

        } catch (error) {
            console.error('Contact API Error:', error.message);

            res.status(500).json({
                success: false,
                message: 'Unable to submit your message. Please try again.'
            });
        }
    }
);

module.exports = router;
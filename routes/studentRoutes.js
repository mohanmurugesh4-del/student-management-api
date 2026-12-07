const express = require('express');
const { body, validationResult } = require('express-validator');

const Student = require('../models/Student');
const authMiddleware = require('../middleware/authMiddleware');

const router = express.Router();


// ==========================================
// JWT AUTHENTICATION
// Protect all student routes
// ==========================================

router.use(authMiddleware);


// ==========================================
// CREATE STUDENT
// POST /api/students
// ==========================================

router.post(
    '/',
    [
        body('name')
            .notEmpty()
            .withMessage('Name is required'),

        body('email')
            .isEmail()
            .withMessage('Please enter a valid email')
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

            const student = new Student(req.body);

            await student.save();

            res.status(201).json({
                success: true,
                message: 'Student created successfully',
                id: student._id
            });

        } catch (error) {
            res.status(500).json({
                success: false,
                message: error.message
            });
        }
    }
);


// ==========================================
// GET ALL STUDENTS
// GET /api/students
// Pagination, Search and Sorting
// ==========================================

router.get('/', async (req, res) => {
    try {
        console.log('Authenticated student route is running');

        const page = Math.max(
            parseInt(req.query.page) || 1,
            1
        );

        const limit = Math.min(
            Math.max(parseInt(req.query.limit) || 10, 1),
            100
        );

        const search = req.query.search || '';
        const sort = req.query.sort;

        const filter = {};

        if (search) {
            filter.name = {
                $regex: search,
                $options: 'i'
            };
        }

        const skip = (page - 1) * limit;

        let sortOption = {};

        if (sort === 'marks') {
            sortOption = {
                'marks.score': -1
            };
        }

        const students = await Student.find(filter)
            .sort(sortOption)
            .skip(skip)
            .limit(limit);

        const total = await Student.countDocuments(filter);

        res.status(200).json({
            success: true,
            data: students,
            total: total,
            page: page,
            limit: limit,
            totalPages: Math.ceil(total / limit)
        });

    } catch (error) {
        console.error('Pagination Error:', error);

        res.status(500).json({
            success: false,
            message: error.message
        });
    }
});


// ==========================================
// GET STUDENT BY ID
// GET /api/students/:id
// ==========================================

router.get('/:id', async (req, res) => {
    try {
        const student = await Student.findById(req.params.id);

        if (!student) {
            return res.status(404).json({
                success: false,
                message: 'Student not found'
            });
        }

        res.status(200).json({
            success: true,
            data: student
        });

    } catch (error) {
        res.status(500).json({
            success: false,
            message: error.message
        });
    }
});


// ==========================================
// UPDATE STUDENT
// PUT /api/students/:id
// ==========================================

router.put('/:id', async (req, res) => {
    try {
        const student = await Student.findByIdAndUpdate(
            req.params.id,
            req.body,
            {
                new: true,
                runValidators: true
            }
        );

        if (!student) {
            return res.status(404).json({
                success: false,
                message: 'Student not found'
            });
        }

        res.status(200).json({
            success: true,
            data: student
        });

    } catch (error) {
        res.status(500).json({
            success: false,
            message: error.message
        });
    }
});


// ==========================================
// PARTIALLY UPDATE STUDENT
// PATCH /api/students/:id
// ==========================================

router.patch('/:id', async (req, res) => {
    try {
        const student = await Student.findByIdAndUpdate(
            req.params.id,
            {
                $set: req.body
            },
            {
                new: true,
                runValidators: true
            }
        );

        if (!student) {
            return res.status(404).json({
                success: false,
                message: 'Student not found'
            });
        }

        res.status(200).json({
            success: true,
            data: student
        });

    } catch (error) {
        res.status(500).json({
            success: false,
            message: error.message
        });
    }
});


// ==========================================
// DELETE STUDENT
// DELETE /api/students/:id
// ==========================================

router.delete('/:id', async (req, res) => {
    try {
        const student = await Student.findByIdAndDelete(
            req.params.id
        );

        if (!student) {
            return res.status(404).json({
                success: false,
                message: 'Student not found'
            });
        }

        res.status(204).send();

    } catch (error) {
        res.status(500).json({
            success: false,
            message: error.message
        });
    }
});


// ==========================================
// EXPORT ROUTER
// ==========================================

module.exports = router;
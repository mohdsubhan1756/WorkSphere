const express = require('express');
const router = express.Router();
const auth = require('../middleware/auth');
const Payroll = require('../models/Payroll');

router.get('/', auth, async (req, res) => {
    try {
        const payrolls = await Payroll.find().populate('employee');
        res.json(payrolls);
    } catch (err) {
        res.status(500).json({ message: err.message });
    }
});

router.post('/', auth, async (req, res) => {
    const payroll = new Payroll(req.body);
    try {
        const newPayroll = await payroll.save();
        res.status(201).json(newPayroll);
    } catch (err) {
        res.status(400).json({ message: err.message });
    }
});

router.delete('/:id', auth, async (req, res) => {
    try {
        await Payroll.findByIdAndDelete(req.params.id);
        res.json({ message: 'Payroll deleted' });
    } catch (err) {
        res.status(500).json({ message: err.message });
    }
});

module.exports = router;
import Emi from '../models/Emi.js';

// @desc    Get all EMIs
// @route   GET /api/emis
// @access  Private/Admin
export const getEmis = async (req, res) => {
  try {
    const emis = await Emi.find({}).populate('product', 'productName category');
    res.json(emis);
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};

// @desc    Create a new EMI
// @route   POST /api/emis
// @access  Private/Admin
export const createEmi = async (req, res) => {
  try {
    const { customerName, product, totalPrice, downPayment, remainingBalance, monthlyEmi, emiDueDate } = req.body;

    const emi = await Emi.create({
      customerName,
      product,
      totalPrice,
      downPayment,
      remainingBalance,
      monthlyEmi,
      emiDueDate
    });

    res.status(201).json(emi);
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};

// @desc    Record an EMI payment
// @route   PUT /api/emis/:id/pay
// @access  Private/Admin
export const payEmi = async (req, res) => {
  try {
    const { amountPaid } = req.body;
    const emi = await Emi.findById(req.params.id);

    if (emi) {
      emi.remainingBalance -= amountPaid;
      if (emi.remainingBalance <= 0) {
        emi.remainingBalance = 0;
        emi.status = 'Completed';
      } else {
        // Shift due date to next month
        emi.emiDueDate = new Date(emi.emiDueDate.setMonth(emi.emiDueDate.getMonth() + 1));
      }
      const updatedEmi = await emi.save();
      res.json(updatedEmi);
    } else {
      res.status(404).json({ message: 'EMI record not found' });
    }
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};

// @desc    Update an EMI record
// @route   PUT /api/emis/:id
// @access  Private/Admin
export const updateEmi = async (req, res) => {
  try {
    const { customerName, product, totalPrice, downPayment, remainingBalance, monthlyEmi, emiDueDate, status } = req.body;
    const emi = await Emi.findById(req.params.id);

    if (emi) {
      emi.customerName = customerName || emi.customerName;
      emi.product = product || emi.product;
      emi.totalPrice = totalPrice !== undefined ? totalPrice : emi.totalPrice;
      emi.downPayment = downPayment !== undefined ? downPayment : emi.downPayment;
      emi.remainingBalance = remainingBalance !== undefined ? remainingBalance : emi.remainingBalance;
      emi.monthlyEmi = monthlyEmi !== undefined ? monthlyEmi : emi.monthlyEmi;
      emi.emiDueDate = emiDueDate || emi.emiDueDate;
      emi.status = status || emi.status;

      const updatedEmi = await emi.save();
      res.json(updatedEmi);
    } else {
      res.status(404).json({ message: 'EMI record not found' });
    }
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};

// @desc    Delete an EMI record
// @route   DELETE /api/emis/:id
// @access  Private/Admin
export const deleteEmi = async (req, res) => {
  try {
    const emi = await Emi.findById(req.params.id);

    if (emi) {
      await emi.deleteOne();
      res.json({ message: 'EMI record removed' });
    } else {
      res.status(404).json({ message: 'EMI record not found' });
    }
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};

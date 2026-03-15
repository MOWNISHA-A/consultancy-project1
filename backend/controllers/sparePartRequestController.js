import SparePartRequest from '../models/SparePartRequest.js';
import Inventory from '../models/Inventory.js';
import Service from '../models/Service.js';
import { logActivity, createNotification } from '../services/logService.js';
import { sendSpareApprovedEmail, sendLowStockAlert } from '../services/emailService.js';
import User from '../models/User.js';

// @desc    Technician requests a spare part
export const createSparePartRequest = async (req, res) => {
  try {
    const { service, part, quantity, reason } = req.body;

    const request = await SparePartRequest.create({
      service,
      technician: req.user._id,
      part,
      quantity,
      reason
    });

    // Update Service status
    await Service.findByIdAndUpdate(service, { status: 'Spare Requested' });

    await logActivity(req.user._id, 'Spare Part Requested', 'Inventory', `Technician requested ${quantity} of part ID ${partId}`);
    
    res.status(201).json(request);
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};

// @desc    Admin approves/rejects request
export const updateSparePartRequestStatus = async (req, res) => {
  try {
    const { status } = req.body; // Approved or Rejected
    const request = await SparePartRequest.findById(req.params.id).populate('part').populate('service');

    if (request) {
      request.status = status;
      await request.save();

      if (status === 'Approved') {
        const part = await Inventory.findById(request.part._id);
        if (part) {
          if (part.quantity < request.quantity) {
            return res.status(400).json({ message: 'Insufficient stock' });
          }
          part.quantity -= request.quantity;
          await part.save();

          // Check for Low Stock Alert
          if (part.quantity < part.minStockLevel) {
            await sendLowStockAlert(process.env.ADMIN_EMAIL, part.productName, part.quantity);
          }

          // Update service status
          await Service.findByIdAndUpdate(request.service, { status: 'Spare Approved' });
          
          // Notify Technician
          const tech = await User.findById(request.technician);
          if (tech) {
            await sendSpareApprovedEmail(tech.email, 'Service Related', part.productName);
          }
          await createNotification(request.technician, 'Spare Part Request Approved', `Your request for ${request.part.productName} has been approved.`);
        }
      } else {
        await createNotification(request.technician, 'Spare Part Request Rejected', `Your request for ${request.part.productName} has been rejected.`);
      }

      await logActivity(req.user._id, `Spare Request ${status}`, 'Inventory', `Request for ${request.part.productName} was ${status}`);
      
      res.json(request);
    } else {
      res.status(404).json({ message: 'Request not found' });
    }
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};

export const getSparePartRequests = async (req, res) => {
  try {
    const requests = await SparePartRequest.find({})
      .populate('service', 'serviceId deviceType')
      .populate('technician', 'name')
      .populate('part', 'productName quantity');
    res.json(requests);
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};

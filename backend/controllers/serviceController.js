import Service from '../models/Service.js';
import { logActivity, createNotification } from '../services/logService.js';
import { 
  sendServiceAssignedEmail, 
  sendServiceStatusEmail, 
  sendServiceCompletedEmail 
} from '../services/emailService.js';
import User from '../models/User.js';

// @desc    Get all services
// @route   GET /api/services
// @access  Private
export const getServices = async (req, res) => {
  try {
    const services = await Service.find({}).populate('technicianAssigned', 'name email').populate('sparePartsUsed.part');
    res.json(services);
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};

// @desc    Get service by serviceId (for public tracking)
// @route   GET /api/services/track/:serviceId
// @access  Public
export const trackService = async (req, res) => {
  try {
    const service = await Service.findOne({ serviceId: req.params.serviceId })
                                 .select('serviceId status deviceType brand problemDescription createdAt updatedAt');
    if (service) {
      res.json(service);
    } else {
      res.status(404).json({ message: 'Service not found. Check the Service ID.' });
    }
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};

// @desc    Create a new service
// @route   POST /api/services
// @access  Private/Admin
export const createService = async (req, res) => {
  try {
    const { customerName, phoneNumber, deviceType, brand, problemDescription, estimatedCost } = req.body;
    
    // Auto Generate Service ID: RS-YYYY-XXXX
    const currentYear = new Date().getFullYear();
    const count = await Service.countDocuments();
    const serviceId = `RS-${currentYear}-${String(count + 1).padStart(4, '0')}`;

    const service = await Service.create({
      serviceId,
      customerName,
      phoneNumber,
      deviceType,
      brand,
      problemDescription,
      estimatedCost,
      status: 'Assigned' // Following new workflow
    });

    await logActivity(req.user._id, 'Service Created', 'Services', `Service ${serviceId} for ${customerName}`);

    // If technician is assigned at creation
    if (req.body.technicianAssigned) {
      const tech = await User.findById(req.body.technicianAssigned);
      if (tech) {
        await sendServiceAssignedEmail(tech.email, serviceId, customerName);
      }
    }

    res.status(201).json(service);
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};

// @desc    Update service details, status & notes
// @route   PUT /api/services/:id
// @access  Private
export const updateService = async (req, res) => {
  try {
    const { 
      customerName, phoneNumber, deviceType, brand, problemDescription, estimatedCost,
      status, notes, technicianAssigned, sparePartsUsed 
    } = req.body;
    
    const service = await Service.findById(req.params.id);

    if (service) {
      service.customerName = customerName || service.customerName;
      service.phoneNumber = phoneNumber || service.phoneNumber;
      service.deviceType = deviceType || service.deviceType;
      service.brand = brand || service.brand;
      service.problemDescription = problemDescription || service.problemDescription;
      service.estimatedCost = estimatedCost !== undefined ? estimatedCost : service.estimatedCost;
      
      if (status && status !== service.status) {
        service.status = status;
        
        // Handle completion logic
        if (status === 'Completed') {
          service.completedAt = new Date();
          const durationMs = service.completedAt - service.createdAt;
          service.serviceDuration = Math.round(durationMs / (1000 * 60)); // in minutes
        }

        // Send Notification to Admin/User
        await createNotification(service.technicianAssigned || req.user._id, 'Service Status Updated', `Service ${service.serviceId} is now ${status}`);
        
        // Log Activity
        await logActivity(req.user._id, 'Service Status Updated', 'Services', `Service ${service.serviceId} moved to ${status}`);

        // Email Notification
        if (status === 'Completed' || status === 'Ready for Delivery') {
          // If we had customer email in Service model, we'd send it here. 
          // Assuming phone is used for WhatsApp/SMS, but the prompt asks for Nodemailer.
          // Let's assume there's a way to get customer email or just notify the technician/admin for now as per prompt "Service status updated".
          // If the service has a linked user (PublicUser), we could get their email.
        }
        
        // Notify technician if status changed by admin
        if (req.user.role === 'Admin' && service.technicianAssigned) {
           const tech = await User.findById(service.technicianAssigned);
           if (tech) {
             await sendServiceStatusEmail(tech.email, service.serviceId, status);
           }
        }
      }
      
      service.notes = notes || service.notes;
      service.technicianAssigned = technicianAssigned || service.technicianAssigned;
      
      if (sparePartsUsed) {
        service.sparePartsUsed = sparePartsUsed;
      }

      const updatedService = await service.save();
      res.json(updatedService);
    } else {
      res.status(404).json({ message: 'Service not found' });
    }
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};

// @desc    Delete a service
// @route   DELETE /api/services/:id
// @access  Private/Admin
export const deleteService = async (req, res) => {
  try {
    const service = await Service.findById(req.params.id);

    if (service) {
      const serviceId = service.serviceId;
      await service.deleteOne();
      await logActivity(req.user._id, 'Service Deleted', 'Services', `Removed service: ${serviceId}`);
      res.json({ message: 'Service removed' });
    } else {
      res.status(404).json({ message: 'Service not found' });
    }
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};

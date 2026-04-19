import { findNearbyHospitals } from '../services/hospitalService.js';

export const getHospitals = async (req, res, next) => {
  try {
    const { lat, lng, category } = req.query;

    if (!lat || !lng) {
      return res.status(400).json({ success: false, message: 'Latitude and longitude are required' });
    }

    const targetCategory = category || 'general';
    const hospitals = await findNearbyHospitals(parseFloat(lat), parseFloat(lng), targetCategory);

    res.json({
      success: true,
      categoryUsed: targetCategory,
      data: hospitals
    });
  } catch (error) {
    next(error);
  }
};

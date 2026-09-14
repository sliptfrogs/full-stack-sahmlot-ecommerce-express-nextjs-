import { CollabBrandService } from '../services/collab.brand.service.js';

export const getAllCollabBrands = async (req, res) => {
  try {
    const data = await CollabBrandService.getAllCollabBrands();
    res
      .status(200)
      .json({ statusCode: 200, message: 'Get data successfully', data });
  } catch (err) {
    res
      .status(err.statusCode || 500)
      .json({ statusCode: err.statusCode || 500, message: err.message });
  }
};

export const getCollabBrandById = async (req, res) => {
  try {
    const id = Number(req.params.id);
    const data = await CollabBrandService.findCollabBrandById(id);
    res
      .status(200)
      .json({ statusCode: 200, message: 'Get data successfully', data });
  } catch (err) {
    res
      .status(err.statusCode || 500)
      .json({ statusCode: err.statusCode || 500, message: err.message });
  }
};

export const createCollabBrand = async (req, res) => {
  try {
    const data = await CollabBrandService.createCollabBrand(req.body);
    res.status(201).json({
      statusCode: 201,
      message: 'Collab brand created successfully',
      data,
    });
  } catch (err) {
    res
      .status(err.statusCode || 500)
      .json({ statusCode: err.statusCode || 500, message: err.message });
  }
};

export const updateCollabBrand = async (req, res) => {
  try {
    const id = Number(req.params.id);
    const data = await CollabBrandService.updateCollabBrand(id, req.body);
    res.status(200).json({
      statusCode: 200,
      message: 'Collab brand updated successfully',
      data,
    });
  } catch (err) {
    res
      .status(err.statusCode || 500)
      .json({ statusCode: err.statusCode || 500, message: err.message });
  }
};

export const deleteCollabBrand = async (req, res) => {
  try {
    const id = Number(req.params.id);
    const data = await CollabBrandService.deleteCollabBrand(id);
    res.status(200).json({
      statusCode: 200,
      message: 'Collab brand deleted successfully',
      data,
    });
  } catch (err) {
    res
      .status(err.statusCode || 500)
      .json({ statusCode: err.statusCode || 500, message: err.message });
  }
};

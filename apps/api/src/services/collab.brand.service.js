import { CollabBrand } from '../models/collab.brand.model.js';
import { Brand } from '../models/brand.model.js';

export class CollabBrandService {
  static async getAllCollabBrands() {
    return await CollabBrand.findAll({
      order: [
        ['display_order', 'ASC'],
        ['id', 'DESC'],
      ],
    });
  }

  static async findCollabBrandById(id) {
    const brand = await CollabBrand.findByPk(id);
    if (!brand) {
      const error = new Error('Collab brand not found');
      error.statusCode = 404;
      throw error;
    }
    return brand;
  }

  static async createCollabBrand(data) {
    const collab = await CollabBrand.create(data);
    if (data.name) {
      await Brand.findOrCreate({
        where: { name: data.name.trim() },
        defaults: { name: data.name.trim() },
      }).catch(() => {});
    }
    return collab;
  }

  static async updateCollabBrand(id, data) {
    const brand = await this.findCollabBrandById(id);
    await brand.update(data);
    if (data.name) {
      await Brand.findOrCreate({
        where: { name: data.name.trim() },
        defaults: { name: data.name.trim() },
      }).catch(() => {});
    }
    return brand;
  }

  static async deleteCollabBrand(id) {
    const brand = await this.findCollabBrandById(id);
    await brand.destroy();
    return { message: 'Collab brand deleted successfully' };
  }
}

import multer from 'multer';
import path from 'path';
import fs from 'fs';
import { fileURLToPath } from 'url';
import { dirname } from 'path';
import { connect } from '../config/db/connect.js';

const __filename = fileURLToPath(import.meta.url);
const __dirname = dirname(__filename);

// Ruta absoluta al directorio de imágenes
const pathImage = path.join(__dirname, '../public/assets/img');


if (!fs.existsSync(pathImage)) {
  fs.mkdirSync(pathImage, { recursive: true });
}

// Configuración de multer
const storage = multer.diskStorage({
  destination: (req, file, cb) => {
    cb(null, pathImage);
  },
  filename: (req, file, cb) => {
    const uniqueSuffix = Date.now() + '-' + Math.round(Math.random() * 1e9);
    cb(null, file.fieldname + '-' + uniqueSuffix + path.extname(file.originalname));
  }
});

const fileFilter = (req, file, cb) => {
  const allowedTypes = ['image/jpeg', 'image/jpg', 'image/png', 'application/pdf'];
  if (allowedTypes.includes(file.mimetype)) {
    cb(null, true);
  } else {
    cb(new Error('Tipo de archivo no permitido'), false);
  }
};

const upload = multer({
  storage,
  fileFilter,
  limits: { fileSize: 10 * 1024 * 1024 } // 5 MB
});

// ✅ POST - Subir imagen
export const uploadFile = [
  upload.single('file'),
  async (req, res) => {
    try {
      if (!req.file) {
        return res.status(400).json({ message: 'No se subió ningún archivo' });
      }



      const customName = req.body.imageName || req.file.originalname;
      const imageUrl = `/assets/img/${req.file.filename}`;
      const moduleFk = req.body.moduleFk || null;

      await connect.query(
        'INSERT INTO img (Img_name, Img_route, Module_fk) VALUES (?, ?, ?)',
        [customName, imageUrl, moduleFk]
      );

      res.status(200).json({
        message: 'Imagen subida y registrada en la base de datos',
        file: { name: customName, url: imageUrl }
      });
    } catch (error) {
      console.error(error);
      res.status(500).json({ message: error.message });
    }
  }
];

// ✅ GET - Todas las imágenes
export const getImages = async (req, res) => {
  try {
    const sqlQuery = `
      SELECT 
        I.Img_id,
        I.Img_name,
        I.Img_route,
        I.Module_fk,
        M.Module_name
      FROM img I 
      LEFT JOIN module M ON I.Module_fk = M.Module_id
    `;
    const [rows] = await connect.query(sqlQuery);
    res.json(rows);
  } catch (error) {
    console.error(error);
    res.status(500).json({ message: 'Error al obtener las imágenes' });
  }
};

// ✅ GET - Imagen por ID
export const getImageById = async (req, res) => {
  try {
    const sqlQuery = `
      SELECT 
        I.Img_id,
        I.Img_name,
        I.Img_route,
        I.Module_fk,
        M.Module_name
      FROM img I 
      LEFT JOIN module M ON I.Module_fk = M.Module_id
      WHERE I.Img_id = ?
    `;
    const [result] = await connect.query(sqlQuery, [req.params.id]);
    if (result.length === 0) return res.status(404).json({ error: "Imagen no encontrada" });
    res.status(200).json(result[0]);
  } catch (error) {
    res.status(500).json({ error: "Error al obtener la imagen", details: error.message });
  }
};

// ✅ PUT - Actualizar imagen
export const updateImage = [
  upload.single('file'),
  async (req, res) => {
    try {

  const { imageName, moduleFk } = req.body;
      const imageId = req.params.id;

      const [result] = await connect.query('SELECT * FROM img WHERE Img_id = ?', [imageId]);
      if (result.length === 0) return res.status(404).json({ error: "Imagen no encontrada" });

      const prevImg = result[0];
      let imageUrl = prevImg.Img_route;

      // Si hay nuevo archivo, eliminar el anterior
      if (req.file) {
        const fullPath = path.join(__dirname, '../../public', prevImg.Img_route);
        if (fs.existsSync(fullPath)) fs.unlinkSync(fullPath);
        imageUrl = `/assets/img/${req.file.filename}`;
      }

      const newName = imageName || prevImg.Img_name;
      const newModuleFk = moduleFk !== undefined ? moduleFk : prevImg.Module_fk;

      await connect.query(
        'UPDATE img SET Img_name = ?, Img_route = ?, Module_fk = ? WHERE Img_id = ?',
        [newName, imageUrl, newModuleFk, imageId]
      );

      res.status(200).json({ message: 'Imagen actualizada correctamente' });
    } catch (error) {
      res.status(500).json({ error: "Error al actualizar imagen", details: error.message });
    }
  }
];

// ✅ DELETE - Eliminar imagen
export const deleteImage = async (req, res) => {
  try {
    const imageId = req.params.id;

    const [result] = await connect.query('SELECT * FROM img WHERE Img_id = ?', [imageId]);
    if (result.length === 0) return res.status(404).json({ error: "Imagen no encontrada" });

    const img = result[0];

    const fullPath = path.join(__dirname, '../../public', img.Img_route);
    if (fs.existsSync(fullPath)) fs.unlinkSync(fullPath);

    await connect.query('DELETE FROM img WHERE Img_id = ?', [imageId]);

    res.status(200).json({ message: 'Imagen eliminada correctamente' });
  } catch (error) {
    res.status(500).json({ error: "Error al eliminar imagen", details: error.message });
  }
};

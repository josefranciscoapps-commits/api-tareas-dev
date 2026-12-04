// 404 en JSON para cualquier ruta que no exista
export const notFound = (req, res) => {
  res.status(404).json({
    error: 'Ruta no encontrada',
    ruta: `${req.method} ${req.originalUrl}`,
  });
};

import React, { useState } from "react";
import {
  Box,
  TextField,
  Button,
  Typography,
  Paper,
  MenuItem,
  Grid,
  Alert,
} from "@mui/material";
import SaveIcon from "@mui/icons-material/Save";
import CloudUploadIcon from '@mui/icons-material/CloudUpload';

// Importaciones para el minicalendario de MUI
import { LocalizationProvider } from '@mui/x-date-pickers/LocalizationProvider';
import { AdapterDayjs } from '@mui/x-date-pickers/AdapterDayjs';
import { DatePicker } from '@mui/x-date-pickers/DatePicker';
import dayjs from 'dayjs';

// Función para generar un código automático
const generarCodigo = () => {
  const randomStr = Math.random().toString(36).substring(2, 8).toUpperCase();
  return `PROD-${randomStr}`;
};

// Función para obtener la fecha de hoy en formato YYYY-MM-DD
const obtenerFechaHoy = () => {
  return new Date().toISOString().split("T")[0];
};

function RegistroProducto({ onRegistroExitoso }) {
  const [formData, setFormData] = useState({
    codigo_producto: generarCodigo(),
    nombre_producto: "",
    cantidad: "",
    tipo_compra: "unidad",
    precio_unitario: "",
    proveedor: "",
    color: "",
    dimensiones: "",
    fecha_Registrarproducto: obtenerFechaHoy(),
  });

  const [imagenUrl, setImagenUrl] = useState(null); 
  const [imagenArchivo, setImagenArchivo] = useState(null); 

  const [mensaje, setMensaje] = useState({ tipo: "", texto: "" });
  const [cargando, setCargando] = useState(false);

  const handleChange = (e) => {
    const { name, value } = e.target;
    setFormData({
      ...formData,
      [name]: value,
    });
  };

  const handleDateChange = (newValue) => {
    setFormData({
      ...formData,
      fecha_Registrarproducto: newValue ? newValue.format('YYYY-MM-DD') : "",
    });
  };

  const handleImagenChange = (e) => {
    const file = e.target.files[0];
    if (file) {
      setImagenArchivo(file);
      setImagenUrl(URL.createObjectURL(file)); 
    }
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setCargando(true);
    setMensaje({ tipo: "", texto: "" });

    const formAEnviar = new FormData();
    Object.keys(formData).forEach(key => {
      formAEnviar.append(key, formData[key]);
    });
    
    if (imagenArchivo) {
      formAEnviar.append("imagen", imagenArchivo);
    }

    try {
      const response = await fetch("http://localhost:3001/api/registrar-producto", {
        method: "POST",
        body: formAEnviar, 
      });

      const data = await response.json();

      if (!response.ok) {
        throw new Error(data.error || "Error al registrar el producto");
      }

      setMensaje({ tipo: "success", texto: "¡Producto registrado con éxito!" });
      
      setFormData({
        codigo_producto: generarCodigo(),
        nombre_producto: "",
        cantidad: "",
        tipo_compra: "unidad",
        precio_unitario: "",
        proveedor: "",
        color: "",
        dimensiones: "",
        fecha_Registrarproducto: obtenerFechaHoy(),
      });
      setImagenArchivo(null);
      setImagenUrl(null);

      setTimeout(() => {
        if (onRegistroExitoso) onRegistroExitoso();
      }, 1500);

    } catch (error) {
      setMensaje({ tipo: "error", texto: error.message });
    } finally {
      setCargando(false);
    }
  };

  return (
    <Paper elevation={3} sx={{ p: 4, maxWidth: 800, mx: "auto", mt: 2 }}>
      <Typography variant="h5" component="h2" gutterBottom color="primary" fontWeight="bold">
        📦 Registrar Nuevo Producto
      </Typography>

      {mensaje.texto && (
        <Alert severity={mensaje.tipo} sx={{ mb: 3 }}>
          {mensaje.texto}
        </Alert>
      )}

      <Box component="form" onSubmit={handleSubmit}>
        <Grid container spacing={3}>
          {/* Fila 1 */}
          <Grid item xs={12} sm={6}>
            <Box 
              sx={{ 
                px: 2, 
                py: 1,
                bgcolor: "grey.100", 
                borderRadius: 1, 
                border: "1px dashed grey",
                minHeight: "56px", 
                display: "flex",
                flexDirection: "column",
                justifyContent: "center"
              }}
            >
              <Typography variant="caption" color="text.secondary" sx={{ lineHeight: 1.2 }}>
                Código Autogenerado:
              </Typography>
              <Typography variant="body1" color="primary" fontWeight="bold">
                {formData.codigo_producto}
              </Typography>
            </Box>
          </Grid>
          
          <Grid item xs={12} sm={6}>
            <TextField
              fullWidth
              required
              label="Nombre del Producto"
              name="nombre_producto"
              value={formData.nombre_producto}
              onChange={handleChange}
            />
          </Grid>

          {/* Fila 2 */}
          <Grid item xs={12} sm={4}>
            <TextField
              fullWidth
              required
              type="number"
              label="Cantidad"
              name="cantidad"
              value={formData.cantidad}
              onChange={handleChange}
              inputProps={{ min: "1" }}
            />
          </Grid>
          <Grid item xs={12} sm={4}>
            <TextField
              fullWidth
              select
              required
              label="Tipo de Compra"
              name="tipo_compra"
              value={formData.tipo_compra}
              onChange={handleChange}
            >
              <MenuItem value="unidad">Unidad</MenuItem>
              <MenuItem value="docena">Docena</MenuItem>
            </TextField>
          </Grid>
          <Grid item xs={12} sm={4}>
            <TextField
              fullWidth
              required
              type="number"
              label="Precio Unitario ($)"
              name="precio_unitario"
              value={formData.precio_unitario}
              onChange={handleChange}
              inputProps={{ step: "0.01", min: "0" }}
            />
          </Grid>

          {/* Fila 3 */}
          <Grid item xs={12} sm={3}>
            <LocalizationProvider dateAdapter={AdapterDayjs}>
              <DatePicker
                label="Fecha de Registro"
                value={formData.fecha_Registrarproducto ? dayjs(formData.fecha_Registrarproducto) : null}
                onChange={handleDateChange}
                format="DD/MM/YYYY"
                slotProps={{
                  textField: {
                    fullWidth: true,
                    required: true
                  }
                }}
              />
            </LocalizationProvider>
          </Grid>
          
          <Grid item xs={12} sm={3}>
            <TextField
              fullWidth
              label="Proveedor"
              name="proveedor"
              value={formData.proveedor}
              onChange={handleChange}
            />
          </Grid>
          <Grid item xs={12} sm={3}>
            <TextField
              fullWidth
              label="Color"
              name="color"
              value={formData.color}
              onChange={handleChange}
            />
          </Grid>
          <Grid item xs={12} sm={3}>
            <TextField
              fullWidth
              label="Dimensiones"
              name="dimensiones"
              placeholder="Ej: 10x15 cm"
              value={formData.dimensiones}
              onChange={handleChange}
            />
          </Grid>

          {/* Fila 4 - Imagen */}
          <Grid item xs={12} sx={{ display: 'flex', alignItems: 'center', gap: 2, mt: 1 }}>
            <Button
              component="label"
              variant="outlined"
              startIcon={<CloudUploadIcon />}
              sx={{ height: '100%', minHeight: '56px' }}
            >
              Subir Imagen del Producto
              <input
                type="file"
                hidden
                accept="image/*"
                onChange={handleImagenChange}
              />
            </Button>
            
            {imagenUrl && (
              <Box 
                component="img" 
                src={imagenUrl} 
                alt="Previsualización" 
                sx={{ width: 60, height: 60, objectFit: 'cover', borderRadius: 1, border: '1px solid #ccc' }}
              />
            )}
          </Grid>

          {/* Botón Guardar */}
          <Grid item xs={12}>
            <Button
              type="submit"
              variant="contained"
              color="primary"
              size="large"
              fullWidth
              disabled={cargando}
              startIcon={<SaveIcon />}
              sx={{ mt: 2, height: 50 }}
            >
              {cargando ? "Guardando..." : "Guardar Producto"}
            </Button>
          </Grid>
        </Grid>
      </Box>
    </Paper>
  );
}

export default RegistroProducto;
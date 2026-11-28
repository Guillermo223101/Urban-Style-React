import { useState, useEffect } from 'react'
import { Routes, Route, useLocation } from 'react-router-dom'

import Header from './components/Header/Header.jsx'
import Carrito from './components/Carrito/Carrito.jsx'
import Footer from './components/Footer/Footer.jsx'
import RutaProtegida from './components/RutaProtegida/RutaProtegida.jsx';

import { crearPedido } from './services/servicioPedidos.js';

import './App.css'

import Inicio from './pages/Inicio.jsx'
import Productos from './pages/Productos.jsx'
import BlogPage from './pages/BlogPage.jsx'
import DetalleProducto from './pages/DetalleProductos.jsx'
import Registro from './pages/Registro.jsx'
import Login from './pages/Login.jsx'
import Admin from './pages/Admin.jsx'
import Vendedor from './pages/Vendedor.jsx';

function cargarCarrito(){
  try {
    const datos = JSON.parse(localStorage.getItem('carritoUrbanStyle') || '[]');
  return Array.isArray(datos) ? datos : [];
  } catch{
  return [];
  }
}

function App() {
  const [carrito, setCarrito] = useState(cargarCarrito);
  const ubicacion = useLocation();

  useEffect(() => { localStorage.setItem('carritoUrbanStyle', JSON.stringify(carrito)); }, [carrito]);

  const agregarProducto = (nuevoProducto) => {
    setCarrito((actual) => {
      const existe = actual.some(item => item.id === nuevoProducto.id);
      if (existe) {
        return actual.map(item => item.id === nuevoProducto.id ? { ...item, cantidad: item.cantidad + 1 } : item);
      }
      return [...actual, { ...nuevoProducto, cantidad: 1 }];
    });
  };

  const cambiarCantidad = (id, cambio) => {
    setCarrito((actual) => {
        return actual.map(item => item.id === id ? { ...item, cantidad: item.cantidad + cambio} : item)
        .filter(item => item.cantidad > 0);
    });
  };

  const eliminarProducto = (id) => {
    setCarrito((actual) => actual.filter(item => item.id !== id));
  };

  const confirmarPedido = async (token) => {
      const pedidoGuardado = await crearPedido(carrito, token);
      setCarrito([]);
      return pedidoGuardado;
  };

  const cantidadCarrito = carrito.reduce((total, item) => total + item.cantidad, 0);

  return (
    <>
        <Header cantidadCarrito={cantidadCarrito} />
        <Carrito 
          carrito={carrito}  
          cambiarCantidad={cambiarCantidad}
          eliminarProducto={eliminarProducto}
          onConfirmarPedido={confirmarPedido}
        />
        <main>
          {ubicacion.state?.inicioSesionExitoso && (
            <div className="container mt-3">
                <div
                    className="alert alert-success"
                    role="status"
                >
                    Inicio de sesión correcto.
                    Bienvenido a UrbanStyle.
                    Rol: <strong>{ubicacion.state.rol}</strong>
                </div>
            </div>
          )}
          <Routes>
              <Route path='/' element={<Inicio onAgregar={agregarProducto} />} />
              <Route path='/productos' element={<Productos onAgregar={agregarProducto} />} />
              <Route path='/blogPage' element={<BlogPage />}/>
              <Route path='/productos/:id' element={<DetalleProducto onAgregar={agregarProducto} />}/>
              <Route path='/registro' element={<Registro />} />
              <Route path='/login' element={<Login />} />
              <Route path='/admin' element={
                <RutaProtegida rolPermitido="ADMIN">
                  <Admin />
                </RutaProtegida>
              }/>
              <Route path='/vendedor' element={
                <RutaProtegida rolPermitido="VENDEDOR">
                  <Vendedor />
                </RutaProtegida>  
              }/>
          </Routes>
        </main>
        <Footer />
    </> 
  )
}

export default App

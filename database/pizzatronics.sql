-- Entrega academica: importar en una base nueva, no sobre la base operativa.
CREATE DATABASE IF NOT EXISTS `pizzatronics` CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci;
USE `pizzatronics`;

-- phpMyAdmin SQL Dump
-- version 5.2.3
-- https://www.phpmyadmin.net/
--
-- Server version: 8.4.3

SET SQL_MODE = "NO_AUTO_VALUE_ON_ZERO";
START TRANSACTION;
SET time_zone = "+00:00";


/*!40101 SET @OLD_CHARACTER_SET_CLIENT=@@CHARACTER_SET_CLIENT */;
/*!40101 SET @OLD_CHARACTER_SET_RESULTS=@@CHARACTER_SET_RESULTS */;
/*!40101 SET @OLD_COLLATION_CONNECTION=@@COLLATION_CONNECTION */;
/*!40101 SET NAMES utf8mb4 */;

--
-- Database: `pizzatronics`
--

-- --------------------------------------------------------

--
-- Table structure for table `categorias`
--

CREATE TABLE `categorias` (
  `id_categoria` int NOT NULL,
  `nombre` varchar(100) COLLATE utf8mb4_unicode_ci NOT NULL
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

--
-- Dumping data for table `categorias`
--

INSERT INTO `categorias` (`id_categoria`, `nombre`) VALUES
(6, 'Bebida'),
(5, 'Ensalada'),
(2, 'Hamburguesa'),
(3, 'Hot Dog'),
(1, 'Pizza'),
(4, 'Sandwich');

-- --------------------------------------------------------

--
-- Table structure for table `clientes`
--

CREATE TABLE `clientes` (
  `id_usuario` int NOT NULL,
  `nombre` varchar(100) COLLATE utf8mb4_unicode_ci NOT NULL,
  `apellido_paterno` varchar(100) COLLATE utf8mb4_unicode_ci NOT NULL,
  `apellido_materno` varchar(100) COLLATE utf8mb4_unicode_ci NOT NULL DEFAULT '',
  `correo` varchar(150) COLLATE utf8mb4_unicode_ci NOT NULL,
  `telefono` varchar(20) COLLATE utf8mb4_unicode_ci NOT NULL,
  `estado` enum('activo','inactivo') COLLATE utf8mb4_unicode_ci NOT NULL DEFAULT 'activo',
  `fecha_registro` datetime NOT NULL DEFAULT CURRENT_TIMESTAMP,
  `calle` varchar(150) COLLATE utf8mb4_unicode_ci NOT NULL DEFAULT '',
  `numero` varchar(20) COLLATE utf8mb4_unicode_ci NOT NULL DEFAULT '',
  `colonia` varchar(100) COLLATE utf8mb4_unicode_ci NOT NULL DEFAULT '',
  `ciudad` varchar(100) COLLATE utf8mb4_unicode_ci NOT NULL DEFAULT '',
  `codigo_postal` varchar(10) COLLATE utf8mb4_unicode_ci NOT NULL DEFAULT '',
  `referencia` text COLLATE utf8mb4_unicode_ci
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

--
-- Dumping data for table `clientes`
--

-- Datos operativos omitidos de la entrega academica.


-- --------------------------------------------------------

--
-- Table structure for table `compras`
--

CREATE TABLE `compras` (
  `id_compra` int NOT NULL,
  `id_proveedor` int NOT NULL,
  `fecha` datetime NOT NULL DEFAULT CURRENT_TIMESTAMP,
  `total` decimal(12,2) NOT NULL DEFAULT '0.00',
  `estado` enum('pendiente','recibida','cancelada') COLLATE utf8mb4_unicode_ci NOT NULL DEFAULT 'pendiente',
  `observaciones` text COLLATE utf8mb4_unicode_ci
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

-- --------------------------------------------------------

--
-- Table structure for table `compra_detalles`
--

CREATE TABLE `compra_detalles` (
  `id_detalle` int NOT NULL,
  `id_compra` int NOT NULL,
  `id_ingrediente` int NOT NULL,
  `cantidad` decimal(12,3) NOT NULL,
  `costo_unitario` decimal(12,2) NOT NULL,
  `subtotal` decimal(12,2) NOT NULL
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

-- --------------------------------------------------------

--
-- Table structure for table `empleados`
--

CREATE TABLE `empleados` (
  `id_empleado` int NOT NULL,
  `id_rol` int NOT NULL,
  `nombre` varchar(100) COLLATE utf8mb4_unicode_ci NOT NULL,
  `apellido_paterno` varchar(100) COLLATE utf8mb4_unicode_ci NOT NULL,
  `apellido_materno` varchar(100) COLLATE utf8mb4_unicode_ci DEFAULT NULL,
  `correo` varchar(150) COLLATE utf8mb4_unicode_ci NOT NULL,
  `telefono` varchar(20) COLLATE utf8mb4_unicode_ci DEFAULT NULL,
  `password_hash` varchar(255) COLLATE utf8mb4_unicode_ci NOT NULL,
  `estado` enum('activo','inactivo') COLLATE utf8mb4_unicode_ci NOT NULL DEFAULT 'activo',
  `fecha_registro` datetime NOT NULL DEFAULT CURRENT_TIMESTAMP
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

--
-- Dumping data for table `empleados`
--

-- Datos operativos omitidos de la entrega academica.


-- --------------------------------------------------------

--
-- Table structure for table `ingredientes`
--

CREATE TABLE `ingredientes` (
  `id_ingrediente` int NOT NULL,
  `id_unidad` int NOT NULL,
  `nombre` varchar(150) COLLATE utf8mb4_unicode_ci NOT NULL,
  `stock_actual` decimal(12,3) NOT NULL DEFAULT '0.000',
  `stock_minimo` decimal(12,3) NOT NULL DEFAULT '0.000',
  `costo_unitario` decimal(12,2) NOT NULL DEFAULT '0.00',
  `activo` tinyint(1) NOT NULL DEFAULT '1',
  `fecha_registro` datetime NOT NULL DEFAULT CURRENT_TIMESTAMP
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

--
-- Dumping data for table `ingredientes`
--

INSERT INTO `ingredientes` (`id_ingrediente`, `id_unidad`, `nombre`, `stock_actual`, `stock_minimo`, `costo_unitario`, `activo`, `fecha_registro`) VALUES
(1, 1, 'Queso Oaxaca', 9.250, 20.000, 160.00, 1, '2026-11-20 22:23:09'),
(2, 5, 'Masa para pizza', 38.000, 10.000, 18.00, 1, '2026-11-21 08:06:36'),
(3, 2, 'Queso mozzarella', 3842.310, 1000.000, 0.12, 1, '2026-11-21 08:06:36'),
(4, 2, 'Pepperoni', 2566.220, 600.000, 0.18, 1, '2026-11-21 08:06:36'),
(5, 2, 'Salsa de tomate', 3800.000, 800.000, 0.05, 1, '2026-11-21 08:06:36'),
(6, 2, 'Champinones', 2000.000, 500.000, 0.09, 1, '2026-11-21 08:06:36'),
(7, 2, 'Pimiento', 1960.000, 400.000, 0.08, 1, '2026-11-21 08:06:36'),
(8, 5, 'Pan de hamburguesa', 52.000, 8.000, 9.00, 1, '2026-11-21 08:06:36'),
(9, 2, 'Carne para hamburguesa', 4000.000, 800.000, 0.15, 1, '2026-11-21 08:06:36'),
(10, 5, 'Queso para hamburguesa', 60.000, 12.000, 4.00, 1, '2026-11-21 08:06:36'),
(11, 2, 'Lechuga', 1998.025, 400.000, 0.04, 1, '2026-11-21 08:06:36'),
(12, 2, 'Tomate fresco', 2498.375, 500.000, 0.04, 1, '2026-11-21 08:06:36'),
(13, 5, 'Pan para hot dog', 40.000, 10.000, 7.00, 1, '2026-11-21 08:06:36'),
(14, 5, 'Salchicha', 45.000, 10.000, 12.00, 1, '2026-11-21 08:06:36'),
(15, 2, 'Tocino', 1999.360, 400.000, 0.16, 1, '2026-11-21 08:06:36'),
(16, 2, 'Cebolla', 2000.000, 400.000, 0.04, 1, '2026-11-21 08:06:36'),
(17, 2, 'Catsup', 1799.730, 300.000, 0.04, 1, '2026-11-21 08:06:36'),
(18, 2, 'Mostaza', 1199.832, 250.000, 0.06, 1, '2026-11-21 08:06:36'),
(19, 5, 'Refresco de cola en lata', 68.000, 12.000, 18.00, 1, '2026-11-21 08:06:36'),
(113, 3, 'Aceite de oliva', 7.352, 1.000, 155.00, 1, '2026-11-22 22:50:32'),
(114, 1, 'Aceitunas negras', 4.755, 1.000, 165.00, 1, '2026-11-22 22:50:32'),
(115, 3, 'Aderezo Cesar', 5.775, 1.000, 110.00, 1, '2026-11-22 22:50:32'),
(116, 3, 'Aderezo de la casa', 5.875, 1.000, 85.00, 1, '2026-11-22 22:50:32'),
(117, 3, 'Agua purificada para masa', 24.610, 5.000, 12.00, 1, '2026-11-22 22:50:32'),
(118, 1, 'Albahaca fresca', 2.000, 0.300, 290.00, 1, '2026-11-22 22:50:32'),
(119, 1, 'Carne de res molida', 14.300, 3.000, 175.00, 1, '2026-11-22 22:50:32'),
(120, 1, 'Cebolla blanca', 14.275, 2.000, 35.00, 1, '2026-11-22 22:50:32'),
(121, 1, 'Cebolla morada', 7.960, 1.000, 48.00, 1, '2026-11-22 22:50:32'),
(122, 1, 'Chile jalapeno', 5.000, 1.000, 90.00, 1, '2026-11-22 22:50:32'),
(123, 1, 'Chorizo', 7.000, 2.000, 145.00, 1, '2026-11-22 22:50:32'),
(124, 1, 'Crutones', 5.825, 1.000, 110.00, 1, '2026-11-22 22:50:32'),
(125, 1, 'Harina de trigo', 7.280, 4.000, 22.00, 1, '2026-11-22 22:50:32'),
(126, 1, 'Jamon', 9.670, 2.000, 145.00, 1, '2026-11-22 22:50:32'),
(127, 1, 'Levadura seca', 1.804, 0.300, 180.00, 1, '2026-11-22 22:50:32'),
(128, 3, 'Mayonesa', 6.575, 1.000, 75.00, 1, '2026-11-22 22:50:32'),
(129, 5, 'Pan de caja', 152.000, 30.000, 3.00, 1, '2026-11-22 22:50:32'),
(130, 5, 'Pan de hot dog', 103.000, 20.000, 8.00, 1, '2026-11-22 22:50:32'),
(131, 1, 'Pechuga de pollo', 16.080, 3.000, 155.00, 1, '2026-11-22 22:50:32'),
(132, 1, 'Pepinillos', 5.965, 1.000, 85.00, 1, '2026-11-22 22:50:32'),
(133, 1, 'Pepino', 7.745, 1.000, 32.00, 1, '2026-11-22 22:50:32'),
(134, 1, 'Pimiento morron', 11.800, 2.000, 95.00, 1, '2026-11-22 22:50:32'),
(135, 1, 'Pina en trozos', 9.910, 2.000, 68.00, 1, '2026-11-22 22:50:32'),
(136, 1, 'Queso azul', 3.000, 0.500, 360.00, 1, '2026-11-22 22:50:32'),
(137, 1, 'Queso cheddar', 8.560, 2.000, 175.00, 1, '2026-11-22 22:50:32'),
(138, 1, 'Queso parmesano', 4.875, 1.000, 330.00, 1, '2026-11-22 22:50:32'),
(139, 1, 'Sal', 7.853, 1.000, 18.00, 1, '2026-11-22 22:50:32'),
(140, 5, 'Salchicha para hot dog', 103.000, 20.000, 11.00, 1, '2026-11-22 22:50:32'),
(141, 3, 'Salsa BBQ', 6.920, 1.000, 90.00, 1, '2026-11-22 22:50:32'),
(142, 3, 'Salsa de tomate para hot dog', 4.000, 1.000, 55.00, 1, '2026-11-22 22:50:32'),
(143, 3, 'Salsa de tomate para pizza', 11.680, 3.000, 65.00, 1, '2026-11-22 22:50:32');

-- --------------------------------------------------------

--
-- Table structure for table `ingrediente_proveedores`
--

CREATE TABLE `ingrediente_proveedores` (
  `id_ingrediente` int NOT NULL,
  `id_proveedor` int NOT NULL
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

--
-- Dumping data for table `ingrediente_proveedores`
--

-- Datos operativos omitidos de la entrega academica.


-- --------------------------------------------------------

--
-- Table structure for table `inventario_productos_terminados`
--

CREATE TABLE `inventario_productos_terminados` (
  `id_producto` int NOT NULL,
  `stock_actual` decimal(12,3) NOT NULL DEFAULT '0.000',
  `stock_minimo` decimal(12,3) NOT NULL DEFAULT '0.000',
  `costo_unitario` decimal(12,2) NOT NULL DEFAULT '0.00',
  `fecha_actualizacion` datetime NOT NULL DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP
) ;

--
-- Dumping data for table `inventario_productos_terminados`
--

INSERT INTO `inventario_productos_terminados` (`id_producto`, `stock_actual`, `stock_minimo`, `costo_unitario`, `fecha_actualizacion`) VALUES
(5, 10.000, 6.000, 14.00, '2026-11-27 09:56:32'),
(6, 0.000, 6.000, 8.00, '2026-11-23 11:23:34'),
(7, 22.000, 6.000, 17.00, '2026-11-27 09:56:32'),
(8, 28.000, 6.000, 17.00, '2026-11-23 14:20:12'),
(9, 24.000, 6.000, 16.00, '2026-11-23 15:48:03'),
(10, 26.000, 6.000, 17.00, '2026-11-23 14:20:12'),
(11, 30.000, 6.000, 16.00, '2026-11-23 11:16:48');

-- --------------------------------------------------------

--
-- Table structure for table `metodos_pago`
--

CREATE TABLE `metodos_pago` (
  `id_metodo` int NOT NULL,
  `nombre` varchar(100) COLLATE utf8mb4_unicode_ci NOT NULL,
  `activo` tinyint(1) NOT NULL DEFAULT '1'
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

--
-- Dumping data for table `metodos_pago`
--

INSERT INTO `metodos_pago` (`id_metodo`, `nombre`, `activo`) VALUES
(1, 'Efectivo', 1),
(2, 'Tarjeta', 1),
(3, 'Transferencia', 1);

-- --------------------------------------------------------

--
-- Table structure for table `movimientos_inventario`
--

CREATE TABLE `movimientos_inventario` (
  `id_movimiento` int NOT NULL,
  `id_ingrediente` int NOT NULL,
  `id_pedido` int DEFAULT NULL,
  `id_compra` int DEFAULT NULL,
  `tipo` enum('entrada','salida','ajuste') COLLATE utf8mb4_unicode_ci NOT NULL,
  `cantidad` decimal(12,3) NOT NULL,
  `stock_anterior` decimal(12,3) NOT NULL,
  `stock_nuevo` decimal(12,3) NOT NULL,
  `motivo` varchar(250) COLLATE utf8mb4_unicode_ci DEFAULT NULL,
  `fecha` datetime NOT NULL DEFAULT CURRENT_TIMESTAMP
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

--
-- Dumping data for table `movimientos_inventario`
--

-- Datos operativos omitidos de la entrega academica.


-- --------------------------------------------------------

--
-- Table structure for table `movimientos_productos_terminados`
--

CREATE TABLE `movimientos_productos_terminados` (
  `id_movimiento` bigint NOT NULL,
  `id_producto` int NOT NULL,
  `tipo` enum('entrada','salida','ajuste') COLLATE utf8mb4_unicode_ci NOT NULL,
  `cantidad` decimal(12,3) NOT NULL,
  `stock_anterior` decimal(12,3) NOT NULL,
  `stock_nuevo` decimal(12,3) NOT NULL,
  `motivo` varchar(250) COLLATE utf8mb4_unicode_ci DEFAULT NULL,
  `fecha` datetime NOT NULL DEFAULT CURRENT_TIMESTAMP,
  `id_pedido` int DEFAULT NULL
) ;

--
-- Dumping data for table `movimientos_productos_terminados`
--

-- Datos operativos omitidos de la entrega academica.


-- --------------------------------------------------------

--
-- Table structure for table `pagos`
--

CREATE TABLE `pagos` (
  `id_pago` int NOT NULL,
  `id_venta` int NOT NULL,
  `id_metodo` int NOT NULL,
  `monto` decimal(12,2) NOT NULL,
  `fecha` datetime NOT NULL DEFAULT CURRENT_TIMESTAMP,
  `referencia` varchar(150) COLLATE utf8mb4_unicode_ci DEFAULT NULL,
  `estado` enum('pendiente','completado','rechazado') COLLATE utf8mb4_unicode_ci NOT NULL DEFAULT 'pendiente'
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

--
-- Dumping data for table `pagos`
--

-- Datos operativos omitidos de la entrega academica.


-- --------------------------------------------------------

--
-- Table structure for table `pedidos`
--

CREATE TABLE `pedidos` (
  `id_pedido` int NOT NULL,
  `folio` varchar(50) COLLATE utf8mb4_unicode_ci NOT NULL,
  `id_usuario` int DEFAULT NULL,
  `cliente_nombre` varchar(250) COLLATE utf8mb4_unicode_ci NOT NULL,
  `direccion_entrega` text COLLATE utf8mb4_unicode_ci,
  `fecha` datetime NOT NULL DEFAULT CURRENT_TIMESTAMP,
  `canal` enum('sucursal','domicilio') COLLATE utf8mb4_unicode_ci NOT NULL,
  `estado` enum('pendiente','aceptado','en_preparacion','listo','en_reparto','entregado','cancelado') COLLATE utf8mb4_unicode_ci NOT NULL DEFAULT 'pendiente',
  `estado_pago` enum('pendiente') COLLATE utf8mb4_unicode_ci NOT NULL DEFAULT 'pendiente',
  `metodo_pago` enum('efectivo','tarjeta') COLLATE utf8mb4_unicode_ci DEFAULT NULL,
  `subtotal` decimal(12,2) NOT NULL,
  `iva` decimal(12,2) NOT NULL,
  `porcentaje_iva` decimal(5,2) NOT NULL DEFAULT '16.00',
  `total` decimal(12,2) NOT NULL,
  `seguimiento_token` char(64) COLLATE utf8mb4_unicode_ci DEFAULT NULL,
  `motivo_cancelacion` varchar(500) COLLATE utf8mb4_unicode_ci DEFAULT NULL,
  `cancelado_por` int DEFAULT NULL,
  `solicitud_estado` enum('pendiente','aprobada','rechazada') COLLATE utf8mb4_unicode_ci DEFAULT NULL,
  `solicitud_motivo` varchar(500) COLLATE utf8mb4_unicode_ci DEFAULT NULL,
  `solicitud_por` int DEFAULT NULL,
  `solicitud_fecha` datetime DEFAULT NULL,
  `solicitud_respuesta` varchar(500) COLLATE utf8mb4_unicode_ci DEFAULT NULL,
  `solicitud_destino` enum('cocina','cliente') COLLATE utf8mb4_unicode_ci DEFAULT NULL,
  `solicitud_resuelto_por` int DEFAULT NULL,
  `solicitud_resuelto_fecha` datetime DEFAULT NULL
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

--
-- Dumping data for table `pedidos`
--

-- Datos operativos omitidos de la entrega academica.


-- --------------------------------------------------------

--
-- Table structure for table `pedido_detalles`
--

CREATE TABLE `pedido_detalles` (
  `id_detalle` int NOT NULL,
  `id_pedido` int NOT NULL,
  `id_producto` int NOT NULL,
  `nombre` varchar(150) COLLATE utf8mb4_unicode_ci NOT NULL,
  `cantidad` int NOT NULL,
  `precio_unitario` decimal(12,2) NOT NULL,
  `subtotal` decimal(12,2) NOT NULL
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

--
-- Dumping data for table `pedido_detalles`
--

-- Datos operativos omitidos de la entrega academica.


-- --------------------------------------------------------

--
-- Table structure for table `pedido_historial`
--

CREATE TABLE `pedido_historial` (
  `id_historial` int NOT NULL,
  `id_pedido` int NOT NULL,
  `estado_anterior` enum('pendiente','aceptado','en_preparacion','listo','en_reparto','entregado','cancelado') COLLATE utf8mb4_unicode_ci DEFAULT NULL,
  `estado_nuevo` enum('pendiente','aceptado','en_preparacion','listo','en_reparto','entregado','cancelado') COLLATE utf8mb4_unicode_ci NOT NULL,
  `fecha` datetime NOT NULL DEFAULT CURRENT_TIMESTAMP
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

--
-- Dumping data for table `pedido_historial`
--

-- Datos operativos omitidos de la entrega academica.


-- --------------------------------------------------------

--
-- Table structure for table `productos`
--

CREATE TABLE `productos` (
  `id_producto` int NOT NULL,
  `id_categoria` int NOT NULL,
  `nombre` varchar(150) COLLATE utf8mb4_unicode_ci NOT NULL,
  `descripcion` text COLLATE utf8mb4_unicode_ci,
  `precio` decimal(12,2) NOT NULL,
  `imagen` text COLLATE utf8mb4_unicode_ci,
  `disponibilidad` tinyint(1) NOT NULL DEFAULT '1',
  `fecha_creacion` datetime NOT NULL DEFAULT CURRENT_TIMESTAMP
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

--
-- Dumping data for table `productos`
--

INSERT INTO `productos` (`id_producto`, `id_categoria`, `nombre`, `descripcion`, `precio`, `imagen`, `disponibilidad`, `fecha_creacion`) VALUES
(1, 1, 'Pizza Pepperoni (Mediana)', 'Pizza con queso mozzarella y pepperoni', 149.00, '/images/productos/pizza-pepperoni.jpg', 1, '2026-11-20 13:30:48'),
(2, 1, 'Pizza Suprema (Mediana)', 'Pizza con mozzarella, pepperoni, jamón, champiñones, pimiento morrón, cebolla y aceitunas negras', 169.00, '/images/productos/pizza-suprema.jpg', 1, '2026-11-20 13:30:48'),
(3, 2, 'Hamburguesa Clásica', 'Hamburguesa con carne, queso y vegetales', 139.00, '/images/productos/hamburguesa-clasica.jpg', 1, '2026-11-20 13:30:48'),
(4, 3, 'Hot Dog Especial', 'Hot dog con ingredientes especiales', 20.00, '/images/productos/hot-dog-especial.jpg', 1, '2026-11-20 13:30:48'),
(5, 6, 'The besto Cola', 'Una rica, nutritiva, llena de azucares y completamente engordante Coca Cola', 25.00, '/images/productos/the-besto-cola.jpg', 1, '2026-11-20 13:53:10'),
(6, 6, 'Agua Natural 600 ml', 'Botella de agua natural de 600 ml', 18.00, '/images/productos/agua-natural-600-ml.jpg', 1, '2026-11-22 22:44:44'),
(7, 6, 'Coca-Cola Original 600 ml', 'Refresco de cola de 600 ml', 28.00, '/images/productos/coca-cola-original-600-ml.jpg', 1, '2026-11-22 22:44:44'),
(8, 6, 'Coca-Cola Sin Azúcar 600 ml', 'Refresco de cola sin azúcar de 600 ml', 28.00, '/images/productos/coca-cola-sin-azucar-600-ml.jpg', 1, '2026-11-22 22:44:44'),
(9, 6, 'Fanta Naranja 600 ml', 'Refresco sabor naranja de 600 ml', 27.00, '/images/productos/fanta-naranja-600-ml.jpg', 1, '2026-11-22 22:44:44'),
(10, 6, 'Sidral Mundet 600 ml', 'Refresco sabor manzana de 600 ml', 28.00, '/images/productos/sidral-mundet-600-ml.jpg', 1, '2026-11-22 22:44:44'),
(11, 6, 'Sprite 600 ml', 'Refresco sabor lima-limón de 600 ml', 27.00, '/images/productos/sprite-600-ml.jpg', 1, '2026-11-22 22:44:44'),
(12, 5, 'Ensalada César', 'Lechuga, pollo, crotones, parmesano y aderezo César', 129.00, '/images/productos/ensalada-cesar.jpg', 1, '2026-11-22 22:44:44'),
(13, 5, 'Ensalada Mediterránea', 'Lechuga, pepino, tomate, aceitunas y queso', 119.00, '/images/productos/ensalada-mediterranea.jpg', 1, '2026-11-22 22:44:44'),
(14, 2, 'Hamburguesa BBQ', 'Hamburguesa con carne, queso, cebolla y salsa BBQ', 159.00, '/images/productos/hamburguesa-bbq.jpg', 1, '2026-11-22 22:44:44'),
(15, 2, 'Hamburguesa de Pollo', 'Hamburguesa con pechuga de pollo y vegetales', 145.00, '/images/productos/hamburguesa-de-pollo.jpg', 1, '2026-11-22 22:44:44'),
(16, 2, 'Hamburguesa Doble Queso', 'Hamburguesa con doble carne, queso y aderezo de la casa', 169.00, '/images/productos/hamburguesa-doble-queso.jpg', 1, '2026-11-22 22:44:44'),
(17, 3, 'Hot Dog Clásico', 'Salchicha, pan, kétchup, mostaza y cebolla', 65.00, '/images/productos/hot-dog-clasico.jpg', 1, '2026-11-22 22:44:44'),
(18, 3, 'Hot Dog con Tocino', 'Hot dog con tocino crujiente, queso y aderezos', 89.00, '/images/productos/hot-dog-con-tocino.jpg', 1, '2026-11-22 22:44:44'),
(19, 1, 'Pizza BBQ Pollo (Mediana)', 'Pizza con pollo, salsa BBQ, cebolla morada y mozzarella', 185.00, '/images/productos/pizza-bbq-pollo.jpg', 1, '2026-11-22 22:44:44'),
(20, 1, 'Pizza Cuatro Quesos (Mediana)', 'Pizza con mozzarella, cheddar, parmesano y queso azul', 179.00, '/images/productos/pizza-cuatro-quesos.jpg', 1, '2026-11-22 22:44:44'),
(21, 1, 'Pizza Hawaiana (Mediana)', 'Pizza con jamón, piña y queso mozzarella', 159.00, '/images/productos/pizza-hawaiana.jpg', 1, '2026-11-22 22:44:44'),
(22, 1, 'Pizza Margarita (Mediana)', 'Pizza con tomate, mozzarella y albahaca', 145.00, '/images/productos/pizza-margarita.jpg', 1, '2026-11-22 22:44:44'),
(23, 1, 'Pizza Mexicana (Mediana)', 'Pizza con chorizo, jalapeño, cebolla y queso', 169.00, '/images/productos/pizza-mexicana.jpg', 1, '2026-11-22 22:44:44'),
(24, 1, 'Pizza Vegetariana (Mediana)', 'Pizza con champiñones, pimiento, cebolla y aceitunas', 159.00, '/images/productos/pizza-vegetariana.jpg', 1, '2026-11-22 22:44:44'),
(25, 4, 'Sándwich de Jamón y Queso', 'Pan tostado con jamón, queso, lechuga y tomate', 95.00, '/images/productos/sandwich-de-jamon-y-queso.jpg', 1, '2026-11-22 22:44:44'),
(26, 4, 'Sándwich de Pollo', 'Sándwich con pollo, lechuga, tomate y aderezo', 115.00, '/images/productos/sandwich-de-pollo.jpg', 1, '2026-11-22 22:44:44'),
(27, 1, 'Pizza Cardiel (Mediana)', 'pizza de tres carnes', 400.00, '', 1, '2026-11-23 20:05:26'),
(28, 1, 'Pizza Pepperoni (Familiar)', 'Pizza con queso mozzarella y pepperoni', 253.30, '/images/productos/pizza-pepperoni.jpg', 1, '2026-11-27 09:48:43'),
(29, 1, 'Pizza Pepperoni (Grande)', 'Pizza con queso mozzarella y pepperoni', 201.15, '/images/productos/pizza-pepperoni.jpg', 1, '2026-11-27 09:48:43'),
(30, 1, 'Pizza Pepperoni (Chica)', 'Pizza con queso mozzarella y pepperoni', 111.75, '/images/productos/pizza-pepperoni.jpg', 1, '2026-11-27 09:48:43'),
(31, 1, 'Pizza Suprema (Familiar)', 'Pizza con mozzarella, pepperoni, jamón, champiñones, pimiento morrón, cebolla y aceitunas negras', 287.30, '/images/productos/pizza-suprema.jpg', 1, '2026-11-27 09:48:43'),
(32, 1, 'Pizza Suprema (Grande)', 'Pizza con mozzarella, pepperoni, jamón, champiñones, pimiento morrón, cebolla y aceitunas negras', 228.15, '/images/productos/pizza-suprema.jpg', 1, '2026-11-27 09:48:43'),
(33, 1, 'Pizza Suprema (Chica)', 'Pizza con mozzarella, pepperoni, jamón, champiñones, pimiento morrón, cebolla y aceitunas negras', 126.75, '/images/productos/pizza-suprema.jpg', 1, '2026-11-27 09:48:43'),
(34, 1, 'Pizza BBQ Pollo (Familiar)', 'Pizza con pollo, salsa BBQ, cebolla morada y mozzarella', 314.50, '/images/productos/pizza-bbq-pollo.jpg', 1, '2026-11-27 09:48:43'),
(35, 1, 'Pizza BBQ Pollo (Grande)', 'Pizza con pollo, salsa BBQ, cebolla morada y mozzarella', 249.75, '/images/productos/pizza-bbq-pollo.jpg', 1, '2026-11-27 09:48:43'),
(36, 1, 'Pizza BBQ Pollo (Chica)', 'Pizza con pollo, salsa BBQ, cebolla morada y mozzarella', 138.75, '/images/productos/pizza-bbq-pollo.jpg', 1, '2026-11-27 09:48:43'),
(37, 1, 'Pizza Cuatro Quesos (Familiar)', 'Pizza con mozzarella, cheddar, parmesano y queso azul', 304.30, '/images/productos/pizza-cuatro-quesos.jpg', 1, '2026-11-27 09:48:43'),
(38, 1, 'Pizza Cuatro Quesos (Grande)', 'Pizza con mozzarella, cheddar, parmesano y queso azul', 241.65, '/images/productos/pizza-cuatro-quesos.jpg', 1, '2026-11-27 09:48:43'),
(39, 1, 'Pizza Cuatro Quesos (Chica)', 'Pizza con mozzarella, cheddar, parmesano y queso azul', 134.25, '/images/productos/pizza-cuatro-quesos.jpg', 1, '2026-11-27 09:48:43'),
(40, 1, 'Pizza Hawaiana (Familiar)', 'Pizza con jamón, piña y queso mozzarella', 270.30, '/images/productos/pizza-hawaiana.jpg', 1, '2026-11-27 09:48:43'),
(41, 1, 'Pizza Hawaiana (Grande)', 'Pizza con jamón, piña y queso mozzarella', 214.65, '/images/productos/pizza-hawaiana.jpg', 1, '2026-11-27 09:48:43'),
(42, 1, 'Pizza Hawaiana (Chica)', 'Pizza con jamón, piña y queso mozzarella', 119.25, '/images/productos/pizza-hawaiana.jpg', 1, '2026-11-27 09:48:43'),
(43, 1, 'Pizza Margarita (Familiar)', 'Pizza con tomate, mozzarella y albahaca', 246.50, '/images/productos/pizza-margarita.jpg', 1, '2026-11-27 09:48:43'),
(44, 1, 'Pizza Margarita (Grande)', 'Pizza con tomate, mozzarella y albahaca', 195.75, '/images/productos/pizza-margarita.jpg', 1, '2026-11-27 09:48:43'),
(45, 1, 'Pizza Margarita (Chica)', 'Pizza con tomate, mozzarella y albahaca', 108.75, '/images/productos/pizza-margarita.jpg', 1, '2026-11-27 09:48:43'),
(46, 1, 'Pizza Mexicana (Familiar)', 'Pizza con chorizo, jalapeño, cebolla y queso', 287.30, '/images/productos/pizza-mexicana.jpg', 1, '2026-11-27 09:48:43'),
(47, 1, 'Pizza Mexicana (Grande)', 'Pizza con chorizo, jalapeño, cebolla y queso', 228.15, '/images/productos/pizza-mexicana.jpg', 1, '2026-11-27 09:48:43'),
(48, 1, 'Pizza Mexicana (Chica)', 'Pizza con chorizo, jalapeño, cebolla y queso', 126.75, '/images/productos/pizza-mexicana.jpg', 1, '2026-11-27 09:48:43'),
(49, 1, 'Pizza Vegetariana (Familiar)', 'Pizza con champiñones, pimiento, cebolla y aceitunas', 270.30, '/images/productos/pizza-vegetariana.jpg', 1, '2026-11-27 09:48:43'),
(50, 1, 'Pizza Vegetariana (Grande)', 'Pizza con champiñones, pimiento, cebolla y aceitunas', 214.65, '/images/productos/pizza-vegetariana.jpg', 1, '2026-11-27 09:48:43'),
(51, 1, 'Pizza Vegetariana (Chica)', 'Pizza con champiñones, pimiento, cebolla y aceitunas', 119.25, '/images/productos/pizza-vegetariana.jpg', 1, '2026-11-27 09:48:43'),
(52, 1, 'Pizza Cardiel (Familiar)', 'pizza de tres carnes', 680.00, '', 1, '2026-11-27 09:48:43'),
(53, 1, 'Pizza Cardiel (Grande)', 'pizza de tres carnes', 540.00, '', 1, '2026-11-27 09:48:43'),
(54, 1, 'Pizza Cardiel (Chica)', 'pizza de tres carnes', 300.00, '', 1, '2026-11-27 09:48:43');

-- --------------------------------------------------------

--
-- Table structure for table `producto_ingredientes`
--

CREATE TABLE `producto_ingredientes` (
  `id_producto` int NOT NULL,
  `id_ingrediente` int NOT NULL,
  `cantidad` decimal(12,3) NOT NULL
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

--
-- Dumping data for table `producto_ingredientes`
--

INSERT INTO `producto_ingredientes` (`id_producto`, `id_ingrediente`, `cantidad`) VALUES
(1, 2, 1.000),
(1, 3, 150.000),
(1, 4, 80.000),
(1, 5, 100.000),
(2, 2, 1.000),
(2, 3, 150.000),
(2, 4, 50.000),
(2, 5, 100.000),
(2, 6, 50.000),
(2, 7, 40.000),
(3, 8, 1.000),
(3, 9, 150.000),
(3, 10, 1.000),
(3, 11, 30.000),
(3, 12, 40.000),
(4, 13, 1.000),
(4, 14, 1.000),
(4, 15, 35.000),
(4, 16, 25.000),
(4, 17, 20.000),
(4, 18, 15.000),
(5, 19, 1.000);

-- --------------------------------------------------------

--
-- Table structure for table `proveedores`
--

CREATE TABLE `proveedores` (
  `id_proveedor` int NOT NULL,
  `nombre` varchar(150) COLLATE utf8mb4_unicode_ci NOT NULL,
  `contacto` varchar(150) COLLATE utf8mb4_unicode_ci DEFAULT NULL,
  `telefono` varchar(20) COLLATE utf8mb4_unicode_ci DEFAULT NULL,
  `correo` varchar(150) COLLATE utf8mb4_unicode_ci DEFAULT NULL,
  `direccion` text COLLATE utf8mb4_unicode_ci,
  `estado` enum('activo','inactivo') COLLATE utf8mb4_unicode_ci NOT NULL DEFAULT 'activo',
  `fecha_registro` datetime NOT NULL DEFAULT CURRENT_TIMESTAMP
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

--
-- Dumping data for table `proveedores`
--

-- Datos operativos omitidos de la entrega academica.


-- --------------------------------------------------------

--
-- Table structure for table `recetas`
--

CREATE TABLE `recetas` (
  `id_receta` int NOT NULL,
  `id_producto` int NOT NULL,
  `id_ingrediente` int NOT NULL,
  `cantidad` decimal(12,3) NOT NULL
) ;

--
-- Dumping data for table `recetas`
--

INSERT INTO `recetas` (`id_receta`, `id_producto`, `id_ingrediente`, `cantidad`) VALUES
(2, 1, 113, 0.012),
(3, 1, 117, 0.110),
(4, 1, 125, 0.180),
(5, 1, 127, 0.004),
(6, 1, 4, 0.090),
(7, 1, 3, 0.170),
(8, 1, 139, 0.003),
(9, 1, 143, 0.090),
(10, 3, 119, 0.150),
(11, 3, 120, 0.025),
(12, 3, 11, 0.025),
(13, 3, 128, 0.015),
(14, 3, 8, 1.000),
(15, 3, 137, 0.035),
(16, 3, 12, 0.045),
(17, 4, 17, 0.015),
(18, 4, 18, 0.012),
(19, 4, 130, 1.000),
(20, 4, 137, 0.035),
(21, 4, 140, 1.000),
(22, 4, 15, 0.035),
(23, 12, 115, 0.045),
(24, 12, 124, 0.035),
(25, 12, 11, 0.160),
(26, 12, 131, 0.130),
(27, 12, 138, 0.025),
(28, 13, 113, 0.020),
(29, 13, 114, 0.040),
(30, 13, 11, 0.120),
(31, 13, 133, 0.085),
(32, 13, 3, 0.070),
(33, 13, 12, 0.090),
(34, 14, 119, 0.160),
(35, 14, 121, 0.035),
(36, 14, 8, 1.000),
(37, 14, 137, 0.035),
(38, 14, 141, 0.035),
(39, 15, 11, 0.030),
(40, 15, 128, 0.020),
(41, 15, 8, 1.000),
(42, 15, 131, 0.170),
(43, 15, 12, 0.040),
(44, 16, 116, 0.025),
(45, 16, 119, 0.250),
(46, 16, 8, 1.000),
(47, 16, 132, 0.035),
(48, 16, 137, 0.070),
(49, 17, 17, 0.020),
(50, 17, 120, 0.025),
(51, 17, 18, 0.015),
(52, 17, 130, 1.000),
(53, 17, 140, 1.000),
(54, 18, 17, 0.020),
(55, 18, 130, 1.000),
(56, 18, 137, 0.025),
(57, 18, 140, 1.000),
(58, 18, 15, 0.050),
(59, 19, 113, 0.012),
(60, 19, 117, 0.110),
(61, 19, 121, 0.040),
(62, 19, 125, 0.180),
(63, 19, 127, 0.004),
(64, 19, 131, 0.110),
(65, 19, 3, 0.170),
(66, 19, 139, 0.003),
(67, 19, 141, 0.080),
(68, 20, 113, 0.012),
(69, 20, 117, 0.110),
(70, 20, 125, 0.180),
(71, 20, 127, 0.004),
(72, 20, 136, 0.025),
(73, 20, 137, 0.050),
(74, 20, 3, 0.100),
(75, 20, 138, 0.035),
(76, 20, 139, 0.003),
(77, 20, 143, 0.090),
(78, 21, 113, 0.012),
(79, 21, 117, 0.110),
(80, 21, 125, 0.180),
(81, 21, 126, 0.080),
(82, 21, 127, 0.004),
(83, 21, 135, 0.090),
(84, 21, 3, 0.170),
(85, 21, 139, 0.003),
(86, 21, 143, 0.090),
(87, 22, 113, 0.012),
(88, 22, 117, 0.110),
(89, 22, 118, 0.012),
(90, 22, 125, 0.180),
(91, 22, 127, 0.004),
(92, 22, 3, 0.170),
(93, 22, 139, 0.003),
(94, 22, 143, 0.090),
(95, 22, 12, 0.090),
(96, 23, 113, 0.012),
(97, 23, 117, 0.110),
(98, 23, 120, 0.040),
(99, 23, 122, 0.025),
(100, 23, 123, 0.090),
(101, 23, 125, 0.180),
(102, 23, 127, 0.004),
(103, 23, 3, 0.170),
(104, 23, 139, 0.003),
(105, 23, 143, 0.090),
(106, 24, 113, 0.012),
(107, 24, 114, 0.035),
(108, 24, 117, 0.110),
(109, 24, 120, 0.040),
(110, 24, 6, 0.070),
(111, 24, 125, 0.180),
(112, 24, 127, 0.004),
(113, 24, 134, 0.060),
(114, 24, 3, 0.170),
(115, 24, 139, 0.003),
(116, 24, 143, 0.090),
(117, 25, 126, 0.070),
(118, 25, 11, 0.025),
(119, 25, 128, 0.015),
(120, 25, 129, 2.000),
(121, 25, 137, 0.045),
(122, 25, 12, 0.040),
(123, 26, 116, 0.025),
(124, 26, 11, 0.030),
(125, 26, 129, 2.000),
(126, 26, 131, 0.120),
(127, 26, 12, 0.040),
(131, 27, 6, 50.000),
(132, 27, 123, 0.250),
(133, 27, 125, 5.000),
(134, 28, 3, 0.289),
(135, 28, 4, 0.153),
(136, 28, 113, 0.020),
(137, 28, 117, 0.187),
(138, 28, 125, 0.306),
(139, 28, 127, 0.007),
(140, 28, 139, 0.005),
(141, 28, 143, 0.153),
(142, 29, 3, 0.230),
(143, 29, 4, 0.122),
(144, 29, 113, 0.016),
(145, 29, 117, 0.149),
(146, 29, 125, 0.243),
(147, 29, 127, 0.005),
(148, 29, 139, 0.004),
(149, 29, 143, 0.122),
(150, 30, 3, 0.119),
(151, 30, 4, 0.063),
(152, 30, 113, 0.008),
(153, 30, 117, 0.077),
(154, 30, 125, 0.126),
(155, 30, 127, 0.003),
(156, 30, 139, 0.002),
(157, 30, 143, 0.063),
(161, 34, 3, 0.289),
(162, 34, 113, 0.020),
(163, 34, 117, 0.187),
(164, 34, 121, 0.068),
(165, 34, 125, 0.306),
(166, 34, 127, 0.007),
(167, 34, 131, 0.187),
(168, 34, 139, 0.005),
(169, 34, 141, 0.136),
(170, 35, 3, 0.230),
(171, 35, 113, 0.016),
(172, 35, 117, 0.149),
(173, 35, 121, 0.054),
(174, 35, 125, 0.243),
(175, 35, 127, 0.005),
(176, 35, 131, 0.149),
(177, 35, 139, 0.004),
(178, 35, 141, 0.108),
(179, 36, 3, 0.119),
(180, 36, 113, 0.008),
(181, 36, 117, 0.077),
(182, 36, 121, 0.028),
(183, 36, 125, 0.126),
(184, 36, 127, 0.003),
(185, 36, 131, 0.077),
(186, 36, 139, 0.002),
(187, 36, 141, 0.056),
(188, 37, 3, 0.170),
(189, 37, 113, 0.020),
(190, 37, 117, 0.187),
(191, 37, 125, 0.306),
(192, 37, 127, 0.007),
(193, 37, 136, 0.043),
(194, 37, 137, 0.085),
(195, 37, 138, 0.060),
(196, 37, 139, 0.005),
(197, 37, 143, 0.153),
(198, 38, 3, 0.135),
(199, 38, 113, 0.016),
(200, 38, 117, 0.149),
(201, 38, 125, 0.243),
(202, 38, 127, 0.005),
(203, 38, 136, 0.034),
(204, 38, 137, 0.068),
(205, 38, 138, 0.047),
(206, 38, 139, 0.004),
(207, 38, 143, 0.122),
(208, 39, 3, 0.070),
(209, 39, 113, 0.008),
(210, 39, 117, 0.077),
(211, 39, 125, 0.126),
(212, 39, 127, 0.003),
(213, 39, 136, 0.018),
(214, 39, 137, 0.035),
(215, 39, 138, 0.025),
(216, 39, 139, 0.002),
(217, 39, 143, 0.063),
(218, 40, 3, 0.289),
(219, 40, 113, 0.020),
(220, 40, 117, 0.187),
(221, 40, 125, 0.306),
(222, 40, 126, 0.136),
(223, 40, 127, 0.007),
(224, 40, 135, 0.153),
(225, 40, 139, 0.005),
(226, 40, 143, 0.153),
(227, 41, 3, 0.230),
(228, 41, 113, 0.016),
(229, 41, 117, 0.149),
(230, 41, 125, 0.243),
(231, 41, 126, 0.108),
(232, 41, 127, 0.005),
(233, 41, 135, 0.122),
(234, 41, 139, 0.004),
(235, 41, 143, 0.122),
(236, 42, 3, 0.119),
(237, 42, 113, 0.008),
(238, 42, 117, 0.077),
(239, 42, 125, 0.126),
(240, 42, 126, 0.056),
(241, 42, 127, 0.003),
(242, 42, 135, 0.063),
(243, 42, 139, 0.002),
(244, 42, 143, 0.063),
(245, 43, 3, 0.289),
(246, 43, 12, 0.153),
(247, 43, 113, 0.020),
(248, 43, 117, 0.187),
(249, 43, 118, 0.020),
(250, 43, 125, 0.306),
(251, 43, 127, 0.007),
(252, 43, 139, 0.005),
(253, 43, 143, 0.153),
(254, 44, 3, 0.230),
(255, 44, 12, 0.122),
(256, 44, 113, 0.016),
(257, 44, 117, 0.149),
(258, 44, 118, 0.016),
(259, 44, 125, 0.243),
(260, 44, 127, 0.005),
(261, 44, 139, 0.004),
(262, 44, 143, 0.122),
(263, 45, 3, 0.119),
(264, 45, 12, 0.063),
(265, 45, 113, 0.008),
(266, 45, 117, 0.077),
(267, 45, 118, 0.008),
(268, 45, 125, 0.126),
(269, 45, 127, 0.003),
(270, 45, 139, 0.002),
(271, 45, 143, 0.063),
(272, 46, 3, 0.289),
(273, 46, 113, 0.020),
(274, 46, 117, 0.187),
(275, 46, 120, 0.068),
(276, 46, 122, 0.043),
(277, 46, 123, 0.153),
(278, 46, 125, 0.306),
(279, 46, 127, 0.007),
(280, 46, 139, 0.005),
(281, 46, 143, 0.153),
(282, 47, 3, 0.230),
(283, 47, 113, 0.016),
(284, 47, 117, 0.149),
(285, 47, 120, 0.054),
(286, 47, 122, 0.034),
(287, 47, 123, 0.122),
(288, 47, 125, 0.243),
(289, 47, 127, 0.005),
(290, 47, 139, 0.004),
(291, 47, 143, 0.122),
(292, 48, 3, 0.119),
(293, 48, 113, 0.008),
(294, 48, 117, 0.077),
(295, 48, 120, 0.028),
(296, 48, 122, 0.018),
(297, 48, 123, 0.063),
(298, 48, 125, 0.126),
(299, 48, 127, 0.003),
(300, 48, 139, 0.002),
(301, 48, 143, 0.063),
(302, 49, 3, 0.289),
(303, 49, 6, 0.119),
(304, 49, 113, 0.020),
(305, 49, 114, 0.060),
(306, 49, 117, 0.187),
(307, 49, 120, 0.068),
(308, 49, 125, 0.306),
(309, 49, 127, 0.007),
(310, 49, 134, 0.102),
(311, 49, 139, 0.005),
(312, 49, 143, 0.153),
(313, 50, 3, 0.230),
(314, 50, 6, 0.095),
(315, 50, 113, 0.016),
(316, 50, 114, 0.047),
(317, 50, 117, 0.149),
(318, 50, 120, 0.054),
(319, 50, 125, 0.243),
(320, 50, 127, 0.005),
(321, 50, 134, 0.081),
(322, 50, 139, 0.004),
(323, 50, 143, 0.122),
(324, 51, 3, 0.119),
(325, 51, 6, 0.049),
(326, 51, 113, 0.008),
(327, 51, 114, 0.025),
(328, 51, 117, 0.077),
(329, 51, 120, 0.028),
(330, 51, 125, 0.126),
(331, 51, 127, 0.003),
(332, 51, 134, 0.042),
(333, 51, 139, 0.002),
(334, 51, 143, 0.063),
(335, 52, 6, 85.000),
(336, 52, 123, 0.425),
(337, 52, 125, 8.500),
(338, 53, 6, 67.500),
(339, 53, 123, 0.338),
(340, 53, 125, 6.750),
(341, 54, 6, 35.000),
(342, 54, 123, 0.175),
(343, 54, 125, 3.500),
(389, 33, 143, 0.063),
(390, 33, 139, 0.002),
(391, 33, 134, 0.028),
(392, 33, 127, 0.003),
(393, 33, 126, 0.035),
(394, 33, 125, 0.126),
(395, 33, 120, 0.021),
(396, 33, 117, 0.077),
(397, 33, 114, 0.018),
(398, 33, 113, 0.008),
(399, 33, 6, 35.000),
(400, 33, 4, 42.000),
(401, 33, 3, 119.000),
(402, 31, 143, 0.153),
(403, 31, 139, 0.005),
(404, 31, 134, 0.068),
(405, 31, 127, 0.007),
(406, 31, 126, 0.085),
(407, 31, 125, 0.306),
(408, 31, 120, 0.051),
(409, 31, 117, 0.187),
(410, 31, 114, 0.043),
(411, 31, 113, 0.020),
(412, 31, 6, 85.000),
(413, 31, 4, 102.000),
(414, 31, 3, 289.000),
(415, 32, 143, 0.122),
(416, 32, 139, 0.004),
(417, 32, 134, 0.054),
(418, 32, 127, 0.005),
(419, 32, 126, 0.068),
(420, 32, 125, 0.243),
(421, 32, 120, 0.041),
(422, 32, 117, 0.149),
(423, 32, 114, 0.034),
(424, 32, 113, 0.016),
(425, 32, 6, 68.000),
(426, 32, 4, 81.000),
(427, 32, 3, 230.000),
(428, 2, 143, 0.090),
(429, 2, 139, 0.003),
(430, 2, 134, 0.040),
(431, 2, 127, 0.004),
(432, 2, 126, 0.050),
(433, 2, 125, 0.180),
(434, 2, 120, 0.030),
(435, 2, 117, 0.110),
(436, 2, 114, 0.025),
(437, 2, 113, 0.012),
(438, 2, 6, 50.000),
(439, 2, 4, 60.000),
(440, 2, 3, 170.000);

-- --------------------------------------------------------

--
-- Table structure for table `receta_imagenes`
--

CREATE TABLE `receta_imagenes` (
  `id_producto` int NOT NULL,
  `imagen` varchar(255) COLLATE utf8mb4_unicode_ci NOT NULL,
  `fecha_actualizacion` timestamp NOT NULL DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

--
-- Dumping data for table `receta_imagenes`
--

-- Datos operativos omitidos de la entrega academica.


-- --------------------------------------------------------

--
-- Table structure for table `roles`
--

CREATE TABLE `roles` (
  `id_rol` int NOT NULL,
  `nombre` varchar(100) COLLATE utf8mb4_unicode_ci NOT NULL,
  `descripcion` text COLLATE utf8mb4_unicode_ci
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

--
-- Dumping data for table `roles`
--

INSERT INTO `roles` (`id_rol`, `nombre`, `descripcion`) VALUES
(1, 'Administrador', 'Acceso a la administración general'),
(2, 'Cajero', 'Gestión de pedidos y cobros'),
(3, 'Cocinero', 'Preparación y seguimiento de pedidos'),
(4, 'Repartidor', 'Gestión de entregas a domicilio'),
(5, 'Almacen', 'Gestión de ingredientes, recetas e inventario'),
(6, 'Super Admin', 'Acceso completo a todos los módulos internos');

-- --------------------------------------------------------

--
-- Table structure for table `unidades_medida`
--

CREATE TABLE `unidades_medida` (
  `id_unidad` int NOT NULL,
  `nombre` varchar(50) COLLATE utf8mb4_unicode_ci NOT NULL,
  `abreviatura` varchar(15) COLLATE utf8mb4_unicode_ci NOT NULL
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

--
-- Dumping data for table `unidades_medida`
--

INSERT INTO `unidades_medida` (`id_unidad`, `nombre`, `abreviatura`) VALUES
(1, 'Kilogramo', 'kg'),
(2, 'Gramo', 'g'),
(3, 'Litro', 'L'),
(4, 'Mililitro', 'ml'),
(5, 'Pieza', 'pza');

-- --------------------------------------------------------

--
-- Table structure for table `ventas`
--

CREATE TABLE `ventas` (
  `id_venta` int NOT NULL,
  `id_pedido` int NOT NULL,
  `folio` varchar(50) COLLATE utf8mb4_unicode_ci NOT NULL,
  `fecha` datetime NOT NULL DEFAULT CURRENT_TIMESTAMP,
  `subtotal` decimal(12,2) NOT NULL,
  `iva` decimal(12,2) NOT NULL,
  `total` decimal(12,2) NOT NULL,
  `estado` enum('registrada','cancelada') COLLATE utf8mb4_unicode_ci NOT NULL DEFAULT 'registrada'
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

--
-- Dumping data for table `ventas`
--

-- Datos operativos omitidos de la entrega academica.


--
-- Indexes for dumped tables
--

--
-- Indexes for table `categorias`
--

-- Historial de demostracion anonimizado
INSERT INTO `clientes` (`id_usuario`, `nombre`, `apellido_paterno`, `apellido_materno`, `correo`, `telefono`, `estado`, `fecha_registro`, `calle`, `numero`, `colonia`, `ciudad`, `codigo_postal`, `referencia`) VALUES
(1, 'Cliente 1', 'Demo', '', 'cliente1@example.invalid', '0000000001', 'activo', '2026-11-21 09:02:15', 'Calle Demo', '1', 'Zona Demo', 'Ciudad Demo', '00000', NULL),
(2, 'Cliente 2', 'Demo', '', 'cliente2@example.invalid', '0000000002', 'activo', '2026-11-23 00:17:51', 'Calle Demo', '2', 'Zona Demo', 'Ciudad Demo', '00000', NULL),
(3, 'Cliente 3', 'Demo', '', 'cliente3@example.invalid', '0000000003', 'activo', '2026-11-23 00:19:57', 'Calle Demo', '3', 'Zona Demo', 'Ciudad Demo', '00000', NULL),
(4, 'Cliente 4', 'Demo', '', 'cliente4@example.invalid', '0000000004', 'activo', '2026-11-23 09:52:46', '', '', '', '', '', NULL),
(5, 'Cliente 5', 'Demo', '', 'cliente5@example.invalid', '0000000005', 'activo', '2026-11-23 11:50:55', '', '', '', '', '', NULL),
(6, 'Cliente 6', 'Demo', '', 'cliente6@example.invalid', '0000000006', 'activo', '2026-11-23 11:58:18', 'Calle Demo', '6', 'Zona Demo', 'Ciudad Demo', '00000', NULL),
(7, 'Cliente 7', 'Demo', '', 'cliente7@example.invalid', '0000000007', 'activo', '2026-11-23 13:37:05', 'Calle Demo', '7', 'Zona Demo', 'Ciudad Demo', '00000', NULL),
(8, 'Cliente 8', 'Demo', '', 'cliente8@example.invalid', '0000000008', 'activo', '2026-11-23 13:45:46', '', '', '', '', '', NULL),
(9, 'Cliente 9', 'Demo', '', 'cliente9@example.invalid', '0000000009', 'activo', '2026-11-23 13:52:28', 'Calle Demo', '9', 'Zona Demo', 'Ciudad Demo', '00000', NULL),
(10, 'Cliente 10', 'Demo', '', 'cliente10@example.invalid', '0000000010', 'activo', '2026-11-23 14:13:17', 'Calle Demo', '10', 'Zona Demo', 'Ciudad Demo', '00000', NULL),
(11, 'Cliente 11', 'Demo', '', 'cliente11@example.invalid', '0000000011', 'activo', '2026-11-23 14:20:12', 'Calle Demo', '11', 'Zona Demo', 'Ciudad Demo', '00000', NULL),
(12, 'Cliente 12', 'Demo', '', 'cliente12@example.invalid', '0000000012', 'activo', '2026-11-23 14:24:17', 'Calle Demo', '12', 'Zona Demo', 'Ciudad Demo', '00000', NULL),
(13, 'Cliente 13', 'Demo', '', 'cliente13@example.invalid', '0000000013', 'activo', '2026-11-23 14:28:14', 'Calle Demo', '13', 'Zona Demo', 'Ciudad Demo', '00000', NULL),
(14, 'Cliente 14', 'Demo', '', 'cliente14@example.invalid', '0000000014', 'activo', '2026-11-23 15:35:55', 'Calle Demo', '14', 'Zona Demo', 'Ciudad Demo', '00000', NULL),
(15, 'Cliente 15', 'Demo', '', 'cliente15@example.invalid', '0000000015', 'activo', '2026-11-23 17:46:08', '', '', '', '', '', NULL),
(16, 'Cliente 16', 'Demo', '', 'cliente16@example.invalid', '0000000016', 'activo', '2026-11-23 17:47:42', 'Calle Demo', '16', 'Zona Demo', 'Ciudad Demo', '00000', NULL),
(17, 'Cliente 17', 'Demo', '', 'cliente17@example.invalid', '0000000017', 'activo', '2026-11-23 18:26:03', '', '', '', '', '', NULL),
(18, 'Cliente 18', 'Demo', '', 'cliente18@example.invalid', '0000000018', 'activo', '2026-11-23 18:27:54', 'Calle Demo', '18', 'Zona Demo', 'Ciudad Demo', '00000', NULL),
(19, 'Cliente 19', 'Demo', '', 'cliente19@example.invalid', '0000000019', 'activo', '2026-11-23 19:49:57', '', '', '', '', '', NULL),
(20, 'Cliente 20', 'Demo', '', 'cliente20@example.invalid', '0000000020', 'activo', '2026-11-23 19:51:49', '', '', '', '', '', NULL),
(21, 'Cliente 21', 'Demo', '', 'cliente21@example.invalid', '0000000021', 'activo', '2026-11-23 20:15:45', 'Calle Demo', '21', 'Zona Demo', 'Ciudad Demo', '00000', NULL),
(22, 'Cliente 22', 'Demo', '', 'cliente22@example.invalid', '0000000022', 'activo', '2026-11-27 14:09:01', '', '', '', '', '', NULL);

INSERT INTO `empleados` (`id_empleado`, `id_rol`, `nombre`, `apellido_paterno`, `apellido_materno`, `correo`, `telefono`, `password_hash`, `estado`, `fecha_registro`) VALUES
(1, 6, 'Empleado 1', 'Demo', NULL, 'empleado1@example.invalid', NULL, '!disabled', 'inactivo', '2026-11-20 22:57:33'),
(2, 2, 'Empleado 2', 'Demo', NULL, 'empleado2@example.invalid', NULL, '!disabled', 'inactivo', '2026-11-21 00:04:51'),
(3, 3, 'Empleado 3', 'Demo', NULL, 'empleado3@example.invalid', NULL, '!disabled', 'inactivo', '2026-11-21 00:05:35'),
(4, 4, 'Empleado 4', 'Demo', NULL, 'empleado4@example.invalid', NULL, '!disabled', 'inactivo', '2026-11-21 00:06:08'),
(5, 5, 'Empleado 5', 'Demo', NULL, 'empleado5@example.invalid', NULL, '!disabled', 'inactivo', '2026-11-21 00:06:46'),
(6, 1, 'Empleado 6', 'Demo', NULL, 'empleado6@example.invalid', NULL, '!disabled', 'inactivo', '2026-11-21 00:21:14');

INSERT INTO `ingrediente_proveedores` (`id_ingrediente`, `id_proveedor`) VALUES
(1, 5),
(3, 5),
(10, 5),
(136, 5),
(137, 5),
(138, 5),
(4, 6),
(9, 6),
(14, 6),
(15, 6),
(119, 6),
(123, 6),
(126, 6),
(131, 6),
(140, 6),
(6, 7),
(7, 7),
(11, 7),
(12, 7),
(16, 7),
(118, 7),
(120, 7),
(121, 7),
(122, 7),
(133, 7),
(134, 7),
(2, 8),
(8, 8),
(13, 8),
(124, 8),
(125, 8),
(127, 8),
(129, 8),
(130, 8),
(5, 9),
(17, 9),
(18, 9),
(114, 9),
(115, 9),
(116, 9),
(128, 9),
(132, 9),
(141, 9),
(142, 9),
(143, 9),
(113, 10),
(139, 10),
(19, 11),
(117, 12),
(135, 13);

INSERT INTO `movimientos_inventario` (`id_movimiento`, `id_ingrediente`, `id_pedido`, `id_compra`, `tipo`, `cantidad`, `stock_anterior`, `stock_nuevo`, `motivo`, `fecha`) VALUES
(1, 1, NULL, NULL, 'entrada', 10.000, 0.000, 10.000, 'existencia inicial', '2026-11-20 22:25:21'),
(2, 1, 3, NULL, 'salida', 0.500, 10.000, 9.500, 'Consumo automático del pedido 3', '2026-11-20 22:35:52'),
(3, 1, NULL, NULL, 'entrada', 4.000, 0.000, 4.000, '[DEMO 2026] Entrada de queso Oaxaca', '2026-09-03 08:30:00'),
(4, 1, NULL, NULL, 'salida', 1.000, 4.000, 3.000, '[DEMO 2026] Consumo de queso Oaxaca', '2026-09-15 20:30:00'),
(5, 1, NULL, NULL, 'salida', 3.000, 3.000, 0.000, '[DEMO 2026] Consumo de queso Oaxaca', '2026-09-27 20:30:00'),
(6, 1, NULL, NULL, 'entrada', 5.000, 0.000, 5.000, '[DEMO 2026] Entrada de queso Oaxaca', '2026-10-05 08:30:00'),
(7, 1, NULL, NULL, 'salida', 2.000, 5.000, 3.000, '[DEMO 2026] Consumo de queso Oaxaca', '2026-10-18 20:30:00'),
(8, 1, NULL, NULL, 'salida', 3.000, 3.000, 0.000, '[DEMO 2026] Consumo de queso Oaxaca', '2026-10-29 20:30:00'),
(9, 2, 95, NULL, 'salida', 2.000, 40.000, 38.000, 'Reserva de ingredientes por pedido', '2026-11-21 09:02:15'),
(10, 3, 95, NULL, 'salida', 300.000, 5000.000, 4700.000, 'Reserva de ingredientes por pedido', '2026-11-21 09:02:15'),
(11, 4, 95, NULL, 'salida', 130.000, 3000.000, 2870.000, 'Reserva de ingredientes por pedido', '2026-11-21 09:02:15'),
(12, 5, 95, NULL, 'salida', 200.000, 4000.000, 3800.000, 'Reserva de ingredientes por pedido', '2026-11-21 09:02:15'),
(13, 6, 95, NULL, 'salida', 50.000, 2500.000, 2450.000, 'Reserva de ingredientes por pedido', '2026-11-21 09:02:15'),
(14, 7, 95, NULL, 'salida', 40.000, 2000.000, 1960.000, 'Reserva de ingredientes por pedido', '2026-11-21 09:02:15'),
(15, 19, 95, NULL, 'salida', 4.000, 72.000, 68.000, 'Reserva de ingredientes por pedido', '2026-11-21 09:02:15'),
(109, 113, NULL, NULL, 'entrada', 8.000, 0.000, 8.000, 'Carga inicial de demostracion PizzaTronics', '2026-11-22 22:50:32'),
(110, 114, NULL, NULL, 'entrada', 5.000, 0.000, 5.000, 'Carga inicial de demostracion PizzaTronics', '2026-11-22 22:50:32'),
(111, 115, NULL, NULL, 'entrada', 6.000, 0.000, 6.000, 'Carga inicial de demostracion PizzaTronics', '2026-11-22 22:50:32'),
(112, 116, NULL, NULL, 'entrada', 6.000, 0.000, 6.000, 'Carga inicial de demostracion PizzaTronics', '2026-11-22 22:50:32'),
(113, 117, NULL, NULL, 'entrada', 30.000, 0.000, 30.000, 'Carga inicial de demostracion PizzaTronics', '2026-11-22 22:50:32'),
(114, 118, NULL, NULL, 'entrada', 2.000, 0.000, 2.000, 'Carga inicial de demostracion PizzaTronics', '2026-11-22 22:50:32'),
(115, 119, NULL, NULL, 'entrada', 18.000, 0.000, 18.000, 'Carga inicial de demostracion PizzaTronics', '2026-11-22 22:50:32'),
(116, 120, NULL, NULL, 'entrada', 15.000, 0.000, 15.000, 'Carga inicial de demostracion PizzaTronics', '2026-11-22 22:50:32'),
(117, 121, NULL, NULL, 'entrada', 8.000, 0.000, 8.000, 'Carga inicial de demostracion PizzaTronics', '2026-11-22 22:50:32'),
(118, 122, NULL, NULL, 'entrada', 5.000, 0.000, 5.000, 'Carga inicial de demostracion PizzaTronics', '2026-11-22 22:50:32'),
(119, 123, NULL, NULL, 'entrada', 8.000, 0.000, 8.000, 'Carga inicial de demostracion PizzaTronics', '2026-11-22 22:50:32'),
(120, 124, NULL, NULL, 'entrada', 6.000, 0.000, 6.000, 'Carga inicial de demostracion PizzaTronics', '2026-11-22 22:50:32'),
(121, 125, NULL, NULL, 'entrada', 25.000, 0.000, 25.000, 'Carga inicial de demostracion PizzaTronics', '2026-11-22 22:50:32'),
(122, 126, NULL, NULL, 'entrada', 10.000, 0.000, 10.000, 'Carga inicial de demostracion PizzaTronics', '2026-11-22 22:50:32'),
(123, 127, NULL, NULL, 'entrada', 2.000, 0.000, 2.000, 'Carga inicial de demostracion PizzaTronics', '2026-11-22 22:50:32'),
(124, 128, NULL, NULL, 'entrada', 7.000, 0.000, 7.000, 'Carga inicial de demostracion PizzaTronics', '2026-11-22 22:50:32'),
(125, 129, NULL, NULL, 'entrada', 160.000, 0.000, 160.000, 'Carga inicial de demostracion PizzaTronics', '2026-11-22 22:50:32'),
(126, 130, NULL, NULL, 'entrada', 120.000, 0.000, 120.000, 'Carga inicial de demostracion PizzaTronics', '2026-11-22 22:50:32'),
(127, 131, NULL, NULL, 'entrada', 18.000, 0.000, 18.000, 'Carga inicial de demostracion PizzaTronics', '2026-11-22 22:50:32'),
(128, 132, NULL, NULL, 'entrada', 6.000, 0.000, 6.000, 'Carga inicial de demostracion PizzaTronics', '2026-11-22 22:50:32'),
(129, 133, NULL, NULL, 'entrada', 8.000, 0.000, 8.000, 'Carga inicial de demostracion PizzaTronics', '2026-11-22 22:50:32'),
(130, 134, NULL, NULL, 'entrada', 12.000, 0.000, 12.000, 'Carga inicial de demostracion PizzaTronics', '2026-11-22 22:50:32'),
(131, 135, NULL, NULL, 'entrada', 10.000, 0.000, 10.000, 'Carga inicial de demostracion PizzaTronics', '2026-11-22 22:50:32'),
(132, 136, NULL, NULL, 'entrada', 3.000, 0.000, 3.000, 'Carga inicial de demostracion PizzaTronics', '2026-11-22 22:50:32'),
(133, 137, NULL, NULL, 'entrada', 10.000, 0.000, 10.000, 'Carga inicial de demostracion PizzaTronics', '2026-11-22 22:50:32'),
(134, 138, NULL, NULL, 'entrada', 5.000, 0.000, 5.000, 'Carga inicial de demostracion PizzaTronics', '2026-11-22 22:50:32'),
(135, 139, NULL, NULL, 'entrada', 8.000, 0.000, 8.000, 'Carga inicial de demostracion PizzaTronics', '2026-11-22 22:50:32'),
(136, 140, NULL, NULL, 'entrada', 120.000, 0.000, 120.000, 'Carga inicial de demostracion PizzaTronics', '2026-11-22 22:50:32'),
(137, 141, NULL, NULL, 'entrada', 7.000, 0.000, 7.000, 'Carga inicial de demostracion PizzaTronics', '2026-11-22 22:50:32'),
(138, 142, NULL, NULL, 'entrada', 4.000, 0.000, 4.000, 'Carga inicial de demostracion PizzaTronics', '2026-11-22 22:50:32'),
(139, 143, NULL, NULL, 'entrada', 16.000, 0.000, 16.000, 'Carga inicial de demostracion PizzaTronics', '2026-11-22 22:50:32'),
(140, 3, 96, NULL, 'salida', 0.170, 4700.000, 4699.830, 'Reserva de ingredientes por pedido', '2026-11-23 00:17:51'),
(141, 4, 96, NULL, 'salida', 0.090, 2870.000, 2869.910, 'Reserva de ingredientes por pedido', '2026-11-23 00:17:51'),
(142, 113, 96, NULL, 'salida', 0.012, 8.000, 7.988, 'Reserva de ingredientes por pedido', '2026-11-23 00:17:51'),
(143, 117, 96, NULL, 'salida', 0.110, 30.000, 29.890, 'Reserva de ingredientes por pedido', '2026-11-23 00:17:51'),
(144, 125, 96, NULL, 'salida', 0.180, 25.000, 24.820, 'Reserva de ingredientes por pedido', '2026-11-23 00:17:51'),
(145, 127, 96, NULL, 'salida', 0.004, 2.000, 1.996, 'Reserva de ingredientes por pedido', '2026-11-23 00:17:51'),
(146, 139, 96, NULL, 'salida', 0.003, 8.000, 7.997, 'Reserva de ingredientes por pedido', '2026-11-23 00:17:51'),
(147, 143, 96, NULL, 'salida', 0.090, 16.000, 15.910, 'Reserva de ingredientes por pedido', '2026-11-23 00:17:51'),
(148, 3, 97, NULL, 'salida', 0.170, 4699.830, 4699.660, 'Reserva de ingredientes por pedido', '2026-11-23 00:19:57'),
(149, 4, 97, NULL, 'salida', 0.090, 2869.910, 2869.820, 'Reserva de ingredientes por pedido', '2026-11-23 00:19:57'),
(150, 113, 97, NULL, 'salida', 0.012, 7.988, 7.976, 'Reserva de ingredientes por pedido', '2026-11-23 00:19:57'),
(151, 117, 97, NULL, 'salida', 0.110, 29.890, 29.780, 'Reserva de ingredientes por pedido', '2026-11-23 00:19:57'),
(152, 125, 97, NULL, 'salida', 0.180, 24.820, 24.640, 'Reserva de ingredientes por pedido', '2026-11-23 00:19:57'),
(153, 127, 97, NULL, 'salida', 0.004, 1.996, 1.992, 'Reserva de ingredientes por pedido', '2026-11-23 00:19:57'),
(154, 139, 97, NULL, 'salida', 0.003, 7.997, 7.994, 'Reserva de ingredientes por pedido', '2026-11-23 00:19:57'),
(155, 143, 97, NULL, 'salida', 0.090, 15.910, 15.820, 'Reserva de ingredientes por pedido', '2026-11-23 00:19:57'),
(156, 3, 97, NULL, 'entrada', 0.170, 4699.660, 4699.830, 'Devolución por cancelación', '2026-11-23 00:29:36'),
(157, 4, 97, NULL, 'entrada', 0.090, 2869.820, 2869.910, 'Devolución por cancelación', '2026-11-23 00:29:36'),
(158, 113, 97, NULL, 'entrada', 0.012, 7.976, 7.988, 'Devolución por cancelación', '2026-11-23 00:29:36'),
(159, 117, 97, NULL, 'entrada', 0.110, 29.780, 29.890, 'Devolución por cancelación', '2026-11-23 00:29:36'),
(160, 125, 97, NULL, 'entrada', 0.180, 24.640, 24.820, 'Devolución por cancelación', '2026-11-23 00:29:36'),
(161, 127, 97, NULL, 'entrada', 0.004, 1.992, 1.996, 'Devolución por cancelación', '2026-11-23 00:29:36'),
(162, 139, 97, NULL, 'entrada', 0.003, 7.994, 7.997, 'Devolución por cancelación', '2026-11-23 00:29:36'),
(163, 143, 97, NULL, 'entrada', 0.090, 15.820, 15.910, 'Devolución por cancelación', '2026-11-23 00:29:36'),
(164, 8, 98, NULL, 'salida', 1.000, 35.000, 34.000, 'Reserva de ingredientes por pedido', '2026-11-23 09:25:42'),
(165, 11, 98, NULL, 'salida', 0.025, 2000.000, 1999.975, 'Reserva de ingredientes por pedido', '2026-11-23 09:25:42'),
(166, 12, 98, NULL, 'salida', 0.045, 2500.000, 2499.955, 'Reserva de ingredientes por pedido', '2026-11-23 09:25:42'),
(167, 119, 98, NULL, 'salida', 0.150, 18.000, 17.850, 'Reserva de ingredientes por pedido', '2026-11-23 09:25:42'),
(168, 120, 98, NULL, 'salida', 0.025, 15.000, 14.975, 'Reserva de ingredientes por pedido', '2026-11-23 09:25:42'),
(169, 128, 98, NULL, 'salida', 0.015, 7.000, 6.985, 'Reserva de ingredientes por pedido', '2026-11-23 09:25:42'),
(170, 137, 98, NULL, 'salida', 0.035, 10.000, 9.965, 'Reserva de ingredientes por pedido', '2026-11-23 09:25:42'),
(171, 8, 98, NULL, 'entrada', 1.000, 34.000, 35.000, 'Devolución por cancelación', '2026-11-23 09:33:02'),
(172, 11, 98, NULL, 'entrada', 0.025, 1999.975, 2000.000, 'Devolución por cancelación', '2026-11-23 09:33:02'),
(173, 12, 98, NULL, 'entrada', 0.045, 2499.955, 2500.000, 'Devolución por cancelación', '2026-11-23 09:33:02'),
(174, 119, 98, NULL, 'entrada', 0.150, 17.850, 18.000, 'Devolución por cancelación', '2026-11-23 09:33:02'),
(175, 120, 98, NULL, 'entrada', 0.025, 14.975, 15.000, 'Devolución por cancelación', '2026-11-23 09:33:02'),
(176, 128, 98, NULL, 'entrada', 0.015, 6.985, 7.000, 'Devolución por cancelación', '2026-11-23 09:33:02'),
(177, 137, 98, NULL, 'entrada', 0.035, 9.965, 10.000, 'Devolución por cancelación', '2026-11-23 09:33:02'),
(178, 3, 99, NULL, 'salida', 0.170, 4699.830, 4699.660, 'Reserva de ingredientes por pedido', '2026-11-23 09:41:22'),
(179, 4, 99, NULL, 'salida', 0.090, 2869.910, 2869.820, 'Reserva de ingredientes por pedido', '2026-11-23 09:41:22'),
(180, 113, 99, NULL, 'salida', 0.012, 7.988, 7.976, 'Reserva de ingredientes por pedido', '2026-11-23 09:41:22'),
(181, 117, 99, NULL, 'salida', 0.110, 29.890, 29.780, 'Reserva de ingredientes por pedido', '2026-11-23 09:41:22'),
(182, 125, 99, NULL, 'salida', 0.180, 24.820, 24.640, 'Reserva de ingredientes por pedido', '2026-11-23 09:41:22'),
(183, 127, 99, NULL, 'salida', 0.004, 1.996, 1.992, 'Reserva de ingredientes por pedido', '2026-11-23 09:41:22'),
(184, 139, 99, NULL, 'salida', 0.003, 7.997, 7.994, 'Reserva de ingredientes por pedido', '2026-11-23 09:41:22'),
(185, 143, 99, NULL, 'salida', 0.090, 15.910, 15.820, 'Reserva de ingredientes por pedido', '2026-11-23 09:41:22'),
(186, 3, 99, NULL, 'entrada', 0.170, 4699.660, 4699.830, 'Devolución por cancelación', '2026-11-23 09:52:00'),
(187, 4, 99, NULL, 'entrada', 0.090, 2869.820, 2869.910, 'Devolución por cancelación', '2026-11-23 09:52:00'),
(188, 113, 99, NULL, 'entrada', 0.012, 7.976, 7.988, 'Devolución por cancelación', '2026-11-23 09:52:00'),
(189, 117, 99, NULL, 'entrada', 0.110, 29.780, 29.890, 'Devolución por cancelación', '2026-11-23 09:52:00'),
(190, 125, 99, NULL, 'entrada', 0.180, 24.640, 24.820, 'Devolución por cancelación', '2026-11-23 09:52:00'),
(191, 127, 99, NULL, 'entrada', 0.004, 1.992, 1.996, 'Devolución por cancelación', '2026-11-23 09:52:00'),
(192, 139, 99, NULL, 'entrada', 0.003, 7.994, 7.997, 'Devolución por cancelación', '2026-11-23 09:52:00'),
(193, 143, 99, NULL, 'entrada', 0.090, 15.820, 15.910, 'Devolución por cancelación', '2026-11-23 09:52:00'),
(194, 3, 100, NULL, 'salida', 0.170, 4699.830, 4699.660, 'Reserva de ingredientes por pedido', '2026-11-23 09:52:46'),
(195, 4, 100, NULL, 'salida', 0.090, 2869.910, 2869.820, 'Reserva de ingredientes por pedido', '2026-11-23 09:52:46'),
(196, 113, 100, NULL, 'salida', 0.012, 7.988, 7.976, 'Reserva de ingredientes por pedido', '2026-11-23 09:52:46'),
(197, 117, 100, NULL, 'salida', 0.110, 29.890, 29.780, 'Reserva de ingredientes por pedido', '2026-11-23 09:52:46'),
(198, 125, 100, NULL, 'salida', 0.180, 24.820, 24.640, 'Reserva de ingredientes por pedido', '2026-11-23 09:52:46'),
(199, 127, 100, NULL, 'salida', 0.004, 1.996, 1.992, 'Reserva de ingredientes por pedido', '2026-11-23 09:52:46'),
(200, 139, 100, NULL, 'salida', 0.003, 7.997, 7.994, 'Reserva de ingredientes por pedido', '2026-11-23 09:52:46'),
(201, 143, 100, NULL, 'salida', 0.090, 15.910, 15.820, 'Reserva de ingredientes por pedido', '2026-11-23 09:52:46'),
(202, 3, 100, NULL, 'entrada', 0.170, 4699.660, 4699.830, 'Devolución por cancelación', '2026-11-23 10:00:22'),
(203, 4, 100, NULL, 'entrada', 0.090, 2869.820, 2869.910, 'Devolución por cancelación', '2026-11-23 10:00:22'),
(204, 113, 100, NULL, 'entrada', 0.012, 7.976, 7.988, 'Devolución por cancelación', '2026-11-23 10:00:22'),
(205, 117, 100, NULL, 'entrada', 0.110, 29.780, 29.890, 'Devolución por cancelación', '2026-11-23 10:00:22'),
(206, 125, 100, NULL, 'entrada', 0.180, 24.640, 24.820, 'Devolución por cancelación', '2026-11-23 10:00:22'),
(207, 127, 100, NULL, 'entrada', 0.004, 1.992, 1.996, 'Devolución por cancelación', '2026-11-23 10:00:22'),
(208, 139, 100, NULL, 'entrada', 0.003, 7.994, 7.997, 'Devolución por cancelación', '2026-11-23 10:00:22'),
(209, 143, 100, NULL, 'entrada', 0.090, 15.820, 15.910, 'Devolución por cancelación', '2026-11-23 10:00:22'),
(210, 3, 101, NULL, 'salida', 0.170, 4699.830, 4699.660, 'Reserva de ingredientes por pedido', '2026-11-23 10:01:10'),
(211, 4, 101, NULL, 'salida', 0.090, 2869.910, 2869.820, 'Reserva de ingredientes por pedido', '2026-11-23 10:01:10'),
(212, 113, 101, NULL, 'salida', 0.012, 7.988, 7.976, 'Reserva de ingredientes por pedido', '2026-11-23 10:01:10'),
(213, 117, 101, NULL, 'salida', 0.110, 29.890, 29.780, 'Reserva de ingredientes por pedido', '2026-11-23 10:01:10'),
(214, 125, 101, NULL, 'salida', 0.180, 24.820, 24.640, 'Reserva de ingredientes por pedido', '2026-11-23 10:01:10'),
(215, 127, 101, NULL, 'salida', 0.004, 1.996, 1.992, 'Reserva de ingredientes por pedido', '2026-11-23 10:01:10'),
(216, 139, 101, NULL, 'salida', 0.003, 7.997, 7.994, 'Reserva de ingredientes por pedido', '2026-11-23 10:01:10'),
(217, 143, 101, NULL, 'salida', 0.090, 15.910, 15.820, 'Reserva de ingredientes por pedido', '2026-11-23 10:01:10'),
(218, 3, 101, NULL, 'entrada', 0.170, 4699.660, 4699.830, 'Devolución por cancelación', '2026-11-23 10:13:02'),
(219, 4, 101, NULL, 'entrada', 0.090, 2869.820, 2869.910, 'Devolución por cancelación', '2026-11-23 10:13:02'),
(220, 113, 101, NULL, 'entrada', 0.012, 7.976, 7.988, 'Devolución por cancelación', '2026-11-23 10:13:02'),
(221, 117, 101, NULL, 'entrada', 0.110, 29.780, 29.890, 'Devolución por cancelación', '2026-11-23 10:13:02'),
(222, 125, 101, NULL, 'entrada', 0.180, 24.640, 24.820, 'Devolución por cancelación', '2026-11-23 10:13:02'),
(223, 127, 101, NULL, 'entrada', 0.004, 1.992, 1.996, 'Devolución por cancelación', '2026-11-23 10:13:02'),
(224, 139, 101, NULL, 'entrada', 0.003, 7.994, 7.997, 'Devolución por cancelación', '2026-11-23 10:13:02'),
(225, 143, 101, NULL, 'entrada', 0.090, 15.820, 15.910, 'Devolución por cancelación', '2026-11-23 10:13:02'),
(226, 3, 102, NULL, 'salida', 0.170, 4699.830, 4699.660, 'Reserva de ingredientes por pedido', '2026-11-23 10:16:56'),
(227, 4, 102, NULL, 'salida', 0.090, 2869.910, 2869.820, 'Reserva de ingredientes por pedido', '2026-11-23 10:16:56'),
(228, 113, 102, NULL, 'salida', 0.012, 7.988, 7.976, 'Reserva de ingredientes por pedido', '2026-11-23 10:16:56'),
(229, 117, 102, NULL, 'salida', 0.110, 29.890, 29.780, 'Reserva de ingredientes por pedido', '2026-11-23 10:16:56'),
(230, 125, 102, NULL, 'salida', 0.180, 24.820, 24.640, 'Reserva de ingredientes por pedido', '2026-11-23 10:16:56'),
(231, 127, 102, NULL, 'salida', 0.004, 1.996, 1.992, 'Reserva de ingredientes por pedido', '2026-11-23 10:16:56'),
(232, 139, 102, NULL, 'salida', 0.003, 7.997, 7.994, 'Reserva de ingredientes por pedido', '2026-11-23 10:16:56'),
(233, 143, 102, NULL, 'salida', 0.090, 15.910, 15.820, 'Reserva de ingredientes por pedido', '2026-11-23 10:16:56'),
(234, 3, 103, NULL, 'salida', 0.170, 4699.660, 4699.490, 'Reserva de ingredientes por pedido', '2026-11-23 10:22:21'),
(235, 4, 103, NULL, 'salida', 0.090, 2869.820, 2869.730, 'Reserva de ingredientes por pedido', '2026-11-23 10:22:21'),
(236, 113, 103, NULL, 'salida', 0.012, 7.976, 7.964, 'Reserva de ingredientes por pedido', '2026-11-23 10:22:21'),
(237, 117, 103, NULL, 'salida', 0.110, 29.780, 29.670, 'Reserva de ingredientes por pedido', '2026-11-23 10:22:21'),
(238, 125, 103, NULL, 'salida', 0.180, 24.640, 24.460, 'Reserva de ingredientes por pedido', '2026-11-23 10:22:21'),
(239, 127, 103, NULL, 'salida', 0.004, 1.992, 1.988, 'Reserva de ingredientes por pedido', '2026-11-23 10:22:21'),
(240, 139, 103, NULL, 'salida', 0.003, 7.994, 7.991, 'Reserva de ingredientes por pedido', '2026-11-23 10:22:21'),
(241, 143, 103, NULL, 'salida', 0.090, 15.820, 15.730, 'Reserva de ingredientes por pedido', '2026-11-23 10:22:21'),
(242, 1, 104, NULL, 'salida', 0.250, 9.500, 9.250, 'Reserva de ingredientes por pedido', '2026-11-23 10:35:58'),
(243, 3, 105, NULL, 'salida', 0.170, 4699.490, 4699.320, 'Reserva de ingredientes por pedido', '2026-11-23 10:50:55'),
(244, 4, 105, NULL, 'salida', 0.090, 2869.730, 2869.640, 'Reserva de ingredientes por pedido', '2026-11-23 10:50:55'),
(245, 113, 105, NULL, 'salida', 0.012, 7.964, 7.952, 'Reserva de ingredientes por pedido', '2026-11-23 10:50:55'),
(246, 117, 105, NULL, 'salida', 0.110, 29.670, 29.560, 'Reserva de ingredientes por pedido', '2026-11-23 10:50:55'),
(247, 125, 105, NULL, 'salida', 0.180, 24.460, 24.280, 'Reserva de ingredientes por pedido', '2026-11-23 10:50:55'),
(248, 127, 105, NULL, 'salida', 0.004, 1.988, 1.984, 'Reserva de ingredientes por pedido', '2026-11-23 10:50:55'),
(249, 139, 105, NULL, 'salida', 0.003, 7.991, 7.988, 'Reserva de ingredientes por pedido', '2026-11-23 10:50:55'),
(250, 143, 105, NULL, 'salida', 0.090, 15.730, 15.640, 'Reserva de ingredientes por pedido', '2026-11-23 10:50:55'),
(251, 3, 106, NULL, 'salida', 0.170, 4699.320, 4699.150, 'Reserva de ingredientes por pedido', '2026-11-23 10:52:10'),
(252, 4, 106, NULL, 'salida', 0.090, 2869.640, 2869.550, 'Reserva de ingredientes por pedido', '2026-11-23 10:52:10'),
(253, 113, 106, NULL, 'salida', 0.012, 7.952, 7.940, 'Reserva de ingredientes por pedido', '2026-11-23 10:52:10'),
(254, 117, 106, NULL, 'salida', 0.110, 29.560, 29.450, 'Reserva de ingredientes por pedido', '2026-11-23 10:52:10'),
(255, 125, 106, NULL, 'salida', 0.180, 24.280, 24.100, 'Reserva de ingredientes por pedido', '2026-11-23 10:52:10'),
(256, 127, 106, NULL, 'salida', 0.004, 1.984, 1.980, 'Reserva de ingredientes por pedido', '2026-11-23 10:52:10'),
(257, 139, 106, NULL, 'salida', 0.003, 7.988, 7.985, 'Reserva de ingredientes por pedido', '2026-11-23 10:52:10'),
(258, 143, 106, NULL, 'salida', 0.090, 15.640, 15.550, 'Reserva de ingredientes por pedido', '2026-11-23 10:52:10'),
(259, 3, 107, NULL, 'salida', 0.170, 4699.150, 4698.980, 'Reserva de ingredientes por pedido', '2026-11-23 11:50:55'),
(260, 4, 107, NULL, 'salida', 0.090, 2869.550, 2869.460, 'Reserva de ingredientes por pedido', '2026-11-23 11:50:55'),
(261, 113, 107, NULL, 'salida', 0.012, 7.940, 7.928, 'Reserva de ingredientes por pedido', '2026-11-23 11:50:55'),
(262, 117, 107, NULL, 'salida', 0.110, 29.450, 29.340, 'Reserva de ingredientes por pedido', '2026-11-23 11:50:55'),
(263, 125, 107, NULL, 'salida', 0.180, 25.200, 25.020, 'Reserva de ingredientes por pedido', '2026-11-23 11:50:55'),
(264, 127, 107, NULL, 'salida', 0.004, 1.980, 1.976, 'Reserva de ingredientes por pedido', '2026-11-23 11:50:55'),
(265, 139, 107, NULL, 'salida', 0.003, 7.985, 7.982, 'Reserva de ingredientes por pedido', '2026-11-23 11:50:55'),
(266, 143, 107, NULL, 'salida', 0.090, 15.550, 15.460, 'Reserva de ingredientes por pedido', '2026-11-23 11:50:55'),
(267, 15, 108, NULL, 'salida', 0.105, 2000.000, 1999.895, 'Reserva de ingredientes por pedido', '2026-11-23 11:58:18'),
(268, 17, 108, NULL, 'salida', 0.045, 1800.000, 1799.955, 'Reserva de ingredientes por pedido', '2026-11-23 11:58:18'),
(269, 18, 108, NULL, 'salida', 0.036, 1200.000, 1199.964, 'Reserva de ingredientes por pedido', '2026-11-23 11:58:18'),
(270, 130, 108, NULL, 'salida', 3.000, 120.000, 117.000, 'Reserva de ingredientes por pedido', '2026-11-23 11:58:18'),
(271, 137, 108, NULL, 'salida', 0.105, 10.000, 9.895, 'Reserva de ingredientes por pedido', '2026-11-23 11:58:18'),
(272, 140, 108, NULL, 'salida', 3.000, 120.000, 117.000, 'Reserva de ingredientes por pedido', '2026-11-23 11:58:18'),
(273, 3, 109, NULL, 'salida', 0.170, 4698.980, 4698.810, 'Reserva de ingredientes por pedido', '2026-11-23 13:34:26'),
(274, 4, 109, NULL, 'salida', 0.090, 2869.460, 2869.370, 'Reserva de ingredientes por pedido', '2026-11-23 13:34:26'),
(275, 8, 109, NULL, 'salida', 2.000, 80.000, 78.000, 'Reserva de ingredientes por pedido', '2026-11-23 13:34:26'),
(276, 11, 109, NULL, 'salida', 0.050, 2000.000, 1999.950, 'Reserva de ingredientes por pedido', '2026-11-23 13:34:26'),
(277, 12, 109, NULL, 'salida', 0.090, 2500.000, 2499.910, 'Reserva de ingredientes por pedido', '2026-11-23 13:34:26'),
(278, 113, 109, NULL, 'salida', 0.012, 7.928, 7.916, 'Reserva de ingredientes por pedido', '2026-11-23 13:34:26'),
(279, 117, 109, NULL, 'salida', 0.110, 29.340, 29.230, 'Reserva de ingredientes por pedido', '2026-11-23 13:34:26'),
(280, 119, 109, NULL, 'salida', 0.300, 18.000, 17.700, 'Reserva de ingredientes por pedido', '2026-11-23 13:34:26'),
(281, 120, 109, NULL, 'salida', 0.050, 15.000, 14.950, 'Reserva de ingredientes por pedido', '2026-11-23 13:34:26'),
(282, 125, 109, NULL, 'salida', 0.180, 25.020, 24.840, 'Reserva de ingredientes por pedido', '2026-11-23 13:34:26'),
(283, 127, 109, NULL, 'salida', 0.004, 1.976, 1.972, 'Reserva de ingredientes por pedido', '2026-11-23 13:34:26'),
(284, 128, 109, NULL, 'salida', 0.030, 7.000, 6.970, 'Reserva de ingredientes por pedido', '2026-11-23 13:34:26'),
(285, 137, 109, NULL, 'salida', 0.070, 9.895, 9.825, 'Reserva de ingredientes por pedido', '2026-11-23 13:34:26'),
(286, 139, 109, NULL, 'salida', 0.003, 7.982, 7.979, 'Reserva de ingredientes por pedido', '2026-11-23 13:34:26'),
(287, 143, 109, NULL, 'salida', 0.090, 15.460, 15.370, 'Reserva de ingredientes por pedido', '2026-11-23 13:34:26'),
(288, 15, 110, NULL, 'salida', 0.105, 1999.895, 1999.790, 'Reserva de ingredientes por pedido', '2026-11-23 13:36:24'),
(289, 17, 110, NULL, 'salida', 0.045, 1799.955, 1799.910, 'Reserva de ingredientes por pedido', '2026-11-23 13:36:24'),
(290, 18, 110, NULL, 'salida', 0.036, 1199.964, 1199.928, 'Reserva de ingredientes por pedido', '2026-11-23 13:36:24'),
(291, 130, 110, NULL, 'salida', 3.000, 117.000, 114.000, 'Reserva de ingredientes por pedido', '2026-11-23 13:36:24'),
(292, 137, 110, NULL, 'salida', 0.105, 9.825, 9.720, 'Reserva de ingredientes por pedido', '2026-11-23 13:36:24'),
(293, 140, 110, NULL, 'salida', 3.000, 117.000, 114.000, 'Reserva de ingredientes por pedido', '2026-11-23 13:36:24'),
(294, 8, 111, NULL, 'salida', 4.000, 78.000, 74.000, 'Reserva de ingredientes por pedido', '2026-11-23 13:37:05'),
(295, 11, 111, NULL, 'salida', 0.120, 1999.950, 1999.830, 'Reserva de ingredientes por pedido', '2026-11-23 13:37:05'),
(296, 12, 111, NULL, 'salida', 0.160, 2499.910, 2499.750, 'Reserva de ingredientes por pedido', '2026-11-23 13:37:05'),
(297, 128, 111, NULL, 'salida', 0.080, 6.970, 6.890, 'Reserva de ingredientes por pedido', '2026-11-23 13:37:05'),
(298, 131, 111, NULL, 'salida', 0.680, 18.000, 17.320, 'Reserva de ingredientes por pedido', '2026-11-23 13:37:05'),
(299, 11, 112, NULL, 'salida', 0.090, 1999.830, 1999.740, 'Reserva de ingredientes por pedido', '2026-11-23 13:44:52'),
(300, 12, 112, NULL, 'salida', 0.120, 2499.750, 2499.630, 'Reserva de ingredientes por pedido', '2026-11-23 13:44:52'),
(301, 116, 112, NULL, 'salida', 0.075, 6.000, 5.925, 'Reserva de ingredientes por pedido', '2026-11-23 13:44:52'),
(302, 129, 112, NULL, 'salida', 6.000, 160.000, 154.000, 'Reserva de ingredientes por pedido', '2026-11-23 13:44:52'),
(303, 131, 112, NULL, 'salida', 0.360, 17.320, 16.960, 'Reserva de ingredientes por pedido', '2026-11-23 13:44:52'),
(304, 3, 113, NULL, 'salida', 0.140, 4698.810, 4698.670, 'Reserva de ingredientes por pedido', '2026-11-23 13:45:46'),
(305, 11, 113, NULL, 'salida', 0.240, 1999.740, 1999.500, 'Reserva de ingredientes por pedido', '2026-11-23 13:45:46'),
(306, 12, 113, NULL, 'salida', 0.180, 2499.630, 2499.450, 'Reserva de ingredientes por pedido', '2026-11-23 13:45:46'),
(307, 113, 113, NULL, 'salida', 0.040, 7.916, 7.876, 'Reserva de ingredientes por pedido', '2026-11-23 13:45:46'),
(308, 114, 113, NULL, 'salida', 0.080, 5.000, 4.920, 'Reserva de ingredientes por pedido', '2026-11-23 13:45:46'),
(309, 133, 113, NULL, 'salida', 0.170, 8.000, 7.830, 'Reserva de ingredientes por pedido', '2026-11-23 13:45:46'),
(310, 8, 114, NULL, 'salida', 1.000, 74.000, 73.000, 'Reserva de ingredientes por pedido', '2026-11-23 13:52:28'),
(311, 116, 114, NULL, 'salida', 0.025, 5.925, 5.900, 'Reserva de ingredientes por pedido', '2026-11-23 13:52:28'),
(312, 119, 114, NULL, 'salida', 0.250, 17.700, 17.450, 'Reserva de ingredientes por pedido', '2026-11-23 13:52:28'),
(313, 132, 114, NULL, 'salida', 0.035, 6.000, 5.965, 'Reserva de ingredientes por pedido', '2026-11-23 13:52:28'),
(314, 137, 114, NULL, 'salida', 0.070, 9.720, 9.650, 'Reserva de ingredientes por pedido', '2026-11-23 13:52:28'),
(315, 3, 115, NULL, 'salida', 0.170, 4698.670, 4698.500, 'Reserva de ingredientes por pedido', '2026-11-23 14:13:17'),
(316, 113, 115, NULL, 'salida', 0.012, 7.876, 7.864, 'Reserva de ingredientes por pedido', '2026-11-23 14:13:17'),
(317, 117, 115, NULL, 'salida', 0.110, 29.230, 29.120, 'Reserva de ingredientes por pedido', '2026-11-23 14:13:17'),
(318, 121, 115, NULL, 'salida', 0.040, 8.000, 7.960, 'Reserva de ingredientes por pedido', '2026-11-23 14:13:17'),
(319, 125, 115, NULL, 'salida', 0.180, 24.840, 24.660, 'Reserva de ingredientes por pedido', '2026-11-23 14:13:17'),
(320, 127, 115, NULL, 'salida', 0.004, 1.972, 1.968, 'Reserva de ingredientes por pedido', '2026-11-23 14:13:17'),
(321, 131, 115, NULL, 'salida', 0.110, 16.960, 16.850, 'Reserva de ingredientes por pedido', '2026-11-23 14:13:17'),
(322, 139, 115, NULL, 'salida', 0.003, 7.979, 7.976, 'Reserva de ingredientes por pedido', '2026-11-23 14:13:17'),
(323, 141, 115, NULL, 'salida', 0.080, 7.000, 6.920, 'Reserva de ingredientes por pedido', '2026-11-23 14:13:17'),
(324, 15, 116, NULL, 'salida', 0.150, 1999.790, 1999.640, 'Reserva de ingredientes por pedido', '2026-11-23 14:20:12'),
(325, 17, 116, NULL, 'salida', 0.060, 1799.910, 1799.850, 'Reserva de ingredientes por pedido', '2026-11-23 14:20:12'),
(326, 130, 116, NULL, 'salida', 3.000, 114.000, 111.000, 'Reserva de ingredientes por pedido', '2026-11-23 14:20:12'),
(327, 137, 116, NULL, 'salida', 0.075, 9.650, 9.575, 'Reserva de ingredientes por pedido', '2026-11-23 14:20:12'),
(328, 140, 116, NULL, 'salida', 3.000, 114.000, 111.000, 'Reserva de ingredientes por pedido', '2026-11-23 14:20:12'),
(329, 3, 117, NULL, 'salida', 0.170, 4698.500, 4698.330, 'Reserva de ingredientes por pedido', '2026-11-23 14:24:17'),
(330, 113, 117, NULL, 'salida', 0.012, 7.864, 7.852, 'Reserva de ingredientes por pedido', '2026-11-23 14:24:17'),
(331, 117, 117, NULL, 'salida', 0.110, 29.120, 29.010, 'Reserva de ingredientes por pedido', '2026-11-23 14:24:17'),
(332, 125, 117, NULL, 'salida', 0.180, 24.660, 24.480, 'Reserva de ingredientes por pedido', '2026-11-23 14:24:17'),
(333, 126, 117, NULL, 'salida', 0.080, 10.000, 9.920, 'Reserva de ingredientes por pedido', '2026-11-23 14:24:17'),
(334, 127, 117, NULL, 'salida', 0.004, 1.968, 1.964, 'Reserva de ingredientes por pedido', '2026-11-23 14:24:17'),
(335, 135, 117, NULL, 'salida', 0.090, 10.000, 9.910, 'Reserva de ingredientes por pedido', '2026-11-23 14:24:17'),
(336, 139, 117, NULL, 'salida', 0.003, 7.976, 7.973, 'Reserva de ingredientes por pedido', '2026-11-23 14:24:17'),
(337, 143, 117, NULL, 'salida', 0.090, 15.370, 15.280, 'Reserva de ingredientes por pedido', '2026-11-23 14:24:17'),
(338, 15, 118, NULL, 'salida', 0.035, 1999.640, 1999.605, 'Reserva de ingredientes por pedido', '2026-11-23 14:28:14'),
(339, 17, 118, NULL, 'salida', 0.015, 1799.850, 1799.835, 'Reserva de ingredientes por pedido', '2026-11-23 14:28:14'),
(340, 18, 118, NULL, 'salida', 0.012, 1199.928, 1199.916, 'Reserva de ingredientes por pedido', '2026-11-23 14:28:14'),
(341, 130, 118, NULL, 'salida', 1.000, 111.000, 110.000, 'Reserva de ingredientes por pedido', '2026-11-23 14:28:14'),
(342, 137, 118, NULL, 'salida', 0.035, 9.575, 9.540, 'Reserva de ingredientes por pedido', '2026-11-23 14:28:14'),
(343, 140, 118, NULL, 'salida', 1.000, 111.000, 110.000, 'Reserva de ingredientes por pedido', '2026-11-23 14:28:14'),
(344, 11, 119, NULL, 'salida', 0.030, 1999.500, 1999.470, 'Reserva de ingredientes por pedido', '2026-11-23 15:34:19'),
(345, 12, 119, NULL, 'salida', 0.040, 2499.450, 2499.410, 'Reserva de ingredientes por pedido', '2026-11-23 15:34:19'),
(346, 116, 119, NULL, 'salida', 0.025, 5.900, 5.875, 'Reserva de ingredientes por pedido', '2026-11-23 15:34:19'),
(347, 129, 119, NULL, 'salida', 2.000, 154.000, 152.000, 'Reserva de ingredientes por pedido', '2026-11-23 15:34:19'),
(348, 131, 119, NULL, 'salida', 0.120, 16.850, 16.730, 'Reserva de ingredientes por pedido', '2026-11-23 15:34:19'),
(349, 8, 121, NULL, 'salida', 1.000, 73.000, 72.000, 'Reserva de ingredientes por pedido', '2026-11-23 15:39:33'),
(350, 11, 121, NULL, 'salida', 0.025, 1999.470, 1999.445, 'Reserva de ingredientes por pedido', '2026-11-23 15:39:33'),
(351, 12, 121, NULL, 'salida', 0.045, 2499.410, 2499.365, 'Reserva de ingredientes por pedido', '2026-11-23 15:39:33'),
(352, 119, 121, NULL, 'salida', 0.150, 17.450, 17.300, 'Reserva de ingredientes por pedido', '2026-11-23 15:39:33'),
(353, 120, 121, NULL, 'salida', 0.025, 14.950, 14.925, 'Reserva de ingredientes por pedido', '2026-11-23 15:39:33'),
(354, 128, 121, NULL, 'salida', 0.015, 6.890, 6.875, 'Reserva de ingredientes por pedido', '2026-11-23 15:39:33'),
(355, 137, 121, NULL, 'salida', 0.035, 9.540, 9.505, 'Reserva de ingredientes por pedido', '2026-11-23 15:39:33'),
(356, 15, 123, NULL, 'salida', 0.035, 1999.605, 1999.570, 'Reserva de ingredientes por pedido', '2026-11-23 17:46:08'),
(357, 17, 123, NULL, 'salida', 0.015, 1799.835, 1799.820, 'Reserva de ingredientes por pedido', '2026-11-23 17:46:08'),
(358, 18, 123, NULL, 'salida', 0.012, 1199.916, 1199.904, 'Reserva de ingredientes por pedido', '2026-11-23 17:46:08'),
(359, 130, 123, NULL, 'salida', 1.000, 110.000, 109.000, 'Reserva de ingredientes por pedido', '2026-11-23 17:46:08'),
(360, 137, 123, NULL, 'salida', 0.035, 9.505, 9.470, 'Reserva de ingredientes por pedido', '2026-11-23 17:46:08'),
(361, 140, 123, NULL, 'salida', 1.000, 110.000, 109.000, 'Reserva de ingredientes por pedido', '2026-11-23 17:46:08'),
(362, 3, 124, NULL, 'salida', 0.170, 4698.330, 4698.160, 'Reserva de ingredientes por pedido', '2026-11-23 17:47:42'),
(363, 4, 124, NULL, 'salida', 0.090, 2869.370, 2869.280, 'Reserva de ingredientes por pedido', '2026-11-23 17:47:42'),
(364, 113, 124, NULL, 'salida', 0.012, 7.852, 7.840, 'Reserva de ingredientes por pedido', '2026-11-23 17:47:42'),
(365, 117, 124, NULL, 'salida', 0.110, 29.010, 28.900, 'Reserva de ingredientes por pedido', '2026-11-23 17:47:42'),
(366, 125, 124, NULL, 'salida', 0.180, 24.480, 24.300, 'Reserva de ingredientes por pedido', '2026-11-23 17:47:42'),
(367, 127, 124, NULL, 'salida', 0.004, 1.964, 1.960, 'Reserva de ingredientes por pedido', '2026-11-23 17:47:42'),
(368, 139, 124, NULL, 'salida', 0.003, 7.973, 7.970, 'Reserva de ingredientes por pedido', '2026-11-23 17:47:42'),
(369, 143, 124, NULL, 'salida', 0.090, 15.280, 15.190, 'Reserva de ingredientes por pedido', '2026-11-23 17:47:42'),
(370, 15, 125, NULL, 'salida', 0.035, 1999.570, 1999.535, 'Reserva de ingredientes por pedido', '2026-11-23 18:26:03'),
(371, 17, 125, NULL, 'salida', 0.015, 1799.820, 1799.805, 'Reserva de ingredientes por pedido', '2026-11-23 18:26:03'),
(372, 18, 125, NULL, 'salida', 0.012, 1199.904, 1199.892, 'Reserva de ingredientes por pedido', '2026-11-23 18:26:03'),
(373, 130, 125, NULL, 'salida', 1.000, 109.000, 108.000, 'Reserva de ingredientes por pedido', '2026-11-23 18:26:03'),
(374, 137, 125, NULL, 'salida', 0.035, 9.470, 9.435, 'Reserva de ingredientes por pedido', '2026-11-23 18:26:03'),
(375, 140, 125, NULL, 'salida', 1.000, 109.000, 108.000, 'Reserva de ingredientes por pedido', '2026-11-23 18:26:03'),
(376, 3, 126, NULL, 'salida', 0.070, 4698.160, 4698.090, 'Reserva de ingredientes por pedido', '2026-11-23 18:27:54'),
(377, 11, 126, NULL, 'salida', 0.120, 1999.445, 1999.325, 'Reserva de ingredientes por pedido', '2026-11-23 18:27:54'),
(378, 12, 126, NULL, 'salida', 0.090, 2499.365, 2499.275, 'Reserva de ingredientes por pedido', '2026-11-23 18:27:54'),
(379, 113, 126, NULL, 'salida', 0.020, 7.840, 7.820, 'Reserva de ingredientes por pedido', '2026-11-23 18:27:54'),
(380, 114, 126, NULL, 'salida', 0.040, 4.920, 4.880, 'Reserva de ingredientes por pedido', '2026-11-23 18:27:54'),
(381, 133, 126, NULL, 'salida', 0.085, 7.830, 7.745, 'Reserva de ingredientes por pedido', '2026-11-23 18:27:54'),
(382, 8, 127, NULL, 'salida', 1.000, 72.000, 71.000, 'Reserva de ingredientes por pedido', '2026-11-23 19:49:57'),
(383, 11, 127, NULL, 'salida', 0.025, 1999.325, 1999.300, 'Reserva de ingredientes por pedido', '2026-11-23 19:49:57'),
(384, 12, 127, NULL, 'salida', 0.045, 2499.275, 2499.230, 'Reserva de ingredientes por pedido', '2026-11-23 19:49:57'),
(385, 119, 127, NULL, 'salida', 0.150, 17.300, 17.150, 'Reserva de ingredientes por pedido', '2026-11-23 19:49:57'),
(386, 120, 127, NULL, 'salida', 0.025, 14.925, 14.900, 'Reserva de ingredientes por pedido', '2026-11-23 19:49:57'),
(387, 128, 127, NULL, 'salida', 0.015, 6.875, 6.860, 'Reserva de ingredientes por pedido', '2026-11-23 19:49:57'),
(388, 137, 127, NULL, 'salida', 0.035, 9.435, 9.400, 'Reserva de ingredientes por pedido', '2026-11-23 19:49:57'),
(389, 3, 128, NULL, 'salida', 2.890, 4698.090, 4695.200, 'Reserva de ingredientes por pedido', '2026-11-23 19:51:49'),
(390, 4, 128, NULL, 'salida', 1.530, 2869.280, 2867.750, 'Reserva de ingredientes por pedido', '2026-11-23 19:51:49'),
(391, 8, 128, NULL, 'salida', 14.000, 71.000, 57.000, 'Reserva de ingredientes por pedido', '2026-11-23 19:51:49'),
(392, 11, 128, NULL, 'salida', 0.350, 1999.300, 1998.950, 'Reserva de ingredientes por pedido', '2026-11-23 19:51:49'),
(393, 12, 128, NULL, 'salida', 0.630, 2499.230, 2498.600, 'Reserva de ingredientes por pedido', '2026-11-23 19:51:49'),
(394, 113, 128, NULL, 'salida', 0.204, 7.820, 7.616, 'Reserva de ingredientes por pedido', '2026-11-23 19:51:49'),
(395, 117, 128, NULL, 'salida', 1.870, 28.900, 27.030, 'Reserva de ingredientes por pedido', '2026-11-23 19:51:49'),
(396, 119, 128, NULL, 'salida', 2.100, 17.150, 15.050, 'Reserva de ingredientes por pedido', '2026-11-23 19:51:49'),
(397, 120, 128, NULL, 'salida', 0.350, 14.900, 14.550, 'Reserva de ingredientes por pedido', '2026-11-23 19:51:49'),
(398, 125, 128, NULL, 'salida', 3.060, 24.300, 21.240, 'Reserva de ingredientes por pedido', '2026-11-23 19:51:49'),
(399, 127, 128, NULL, 'salida', 0.068, 1.960, 1.892, 'Reserva de ingredientes por pedido', '2026-11-23 19:51:49'),
(400, 128, 128, NULL, 'salida', 0.210, 6.860, 6.650, 'Reserva de ingredientes por pedido', '2026-11-23 19:51:49'),
(401, 137, 128, NULL, 'salida', 0.490, 9.400, 8.910, 'Reserva de ingredientes por pedido', '2026-11-23 19:51:49'),
(402, 139, 128, NULL, 'salida', 0.051, 7.970, 7.919, 'Reserva de ingredientes por pedido', '2026-11-23 19:51:49'),
(403, 143, 128, NULL, 'salida', 1.530, 15.190, 13.660, 'Reserva de ingredientes por pedido', '2026-11-23 19:51:49'),
(404, 6, 129, NULL, 'salida', 200.000, 2450.000, 2250.000, 'Reserva de ingredientes por pedido', '2026-11-23 20:15:45'),
(405, 123, 129, NULL, 'salida', 1.000, 8.000, 7.000, 'Reserva de ingredientes por pedido', '2026-11-23 20:15:45'),
(406, 125, 129, NULL, 'salida', 20.000, 21.240, 1.240, 'Reserva de ingredientes por pedido', '2026-11-23 20:15:45'),
(407, 3, 130, NULL, 'salida', 0.170, 4695.200, 4695.030, 'Reserva de ingredientes por pedido', '2026-11-26 19:39:46'),
(408, 4, 130, NULL, 'salida', 0.090, 2867.750, 2867.660, 'Reserva de ingredientes por pedido', '2026-11-26 19:39:46'),
(409, 8, 130, NULL, 'salida', 1.000, 57.000, 56.000, 'Reserva de ingredientes por pedido', '2026-11-26 19:39:46'),
(410, 11, 130, NULL, 'salida', 0.025, 1998.950, 1998.925, 'Reserva de ingredientes por pedido', '2026-11-26 19:39:46'),
(411, 12, 130, NULL, 'salida', 0.045, 2498.600, 2498.555, 'Reserva de ingredientes por pedido', '2026-11-26 19:39:46'),
(412, 113, 130, NULL, 'salida', 0.012, 7.616, 7.604, 'Reserva de ingredientes por pedido', '2026-11-26 19:39:46'),
(413, 117, 130, NULL, 'salida', 0.110, 27.030, 26.920, 'Reserva de ingredientes por pedido', '2026-11-26 19:39:46'),
(414, 119, 130, NULL, 'salida', 0.150, 15.050, 14.900, 'Reserva de ingredientes por pedido', '2026-11-26 19:39:46'),
(415, 120, 130, NULL, 'salida', 0.025, 14.550, 14.525, 'Reserva de ingredientes por pedido', '2026-11-26 19:39:46'),
(416, 125, 130, NULL, 'salida', 0.180, 1.240, 1.060, 'Reserva de ingredientes por pedido', '2026-11-26 19:39:46'),
(417, 127, 130, NULL, 'salida', 0.004, 1.892, 1.888, 'Reserva de ingredientes por pedido', '2026-11-26 19:39:46'),
(418, 128, 130, NULL, 'salida', 0.015, 6.650, 6.635, 'Reserva de ingredientes por pedido', '2026-11-26 19:39:46'),
(419, 137, 130, NULL, 'salida', 0.035, 8.910, 8.875, 'Reserva de ingredientes por pedido', '2026-11-26 19:39:46'),
(420, 139, 130, NULL, 'salida', 0.003, 7.919, 7.916, 'Reserva de ingredientes por pedido', '2026-11-26 19:39:46'),
(421, 143, 130, NULL, 'salida', 0.090, 13.660, 13.570, 'Reserva de ingredientes por pedido', '2026-11-26 19:39:46'),
(422, 3, 131, NULL, 'salida', 0.850, 4695.030, 4694.180, 'Reserva de ingredientes por pedido', '2026-11-27 09:19:25'),
(423, 4, 131, NULL, 'salida', 0.450, 2867.660, 2867.210, 'Reserva de ingredientes por pedido', '2026-11-27 09:19:25'),
(424, 8, 131, NULL, 'salida', 4.000, 56.000, 52.000, 'Reserva de ingredientes por pedido', '2026-11-27 09:19:25'),
(425, 11, 131, NULL, 'salida', 0.100, 1998.925, 1998.825, 'Reserva de ingredientes por pedido', '2026-11-27 09:19:25'),
(426, 12, 131, NULL, 'salida', 0.180, 2498.555, 2498.375, 'Reserva de ingredientes por pedido', '2026-11-27 09:19:25'),
(427, 15, 131, NULL, 'salida', 0.175, 1999.535, 1999.360, 'Reserva de ingredientes por pedido', '2026-11-27 09:19:25'),
(428, 17, 131, NULL, 'salida', 0.075, 1799.805, 1799.730, 'Reserva de ingredientes por pedido', '2026-11-27 09:19:25'),
(429, 18, 131, NULL, 'salida', 0.060, 1199.892, 1199.832, 'Reserva de ingredientes por pedido', '2026-11-27 09:19:25'),
(430, 113, 131, NULL, 'salida', 0.060, 7.604, 7.544, 'Reserva de ingredientes por pedido', '2026-11-27 09:19:25'),
(431, 117, 131, NULL, 'salida', 0.550, 26.920, 26.370, 'Reserva de ingredientes por pedido', '2026-11-27 09:19:25'),
(432, 119, 131, NULL, 'salida', 0.600, 14.900, 14.300, 'Reserva de ingredientes por pedido', '2026-11-27 09:19:25'),
(433, 120, 131, NULL, 'salida', 0.100, 14.525, 14.425, 'Reserva de ingredientes por pedido', '2026-11-27 09:19:25'),
(434, 125, 131, NULL, 'salida', 0.900, 1.060, 0.160, 'Reserva de ingredientes por pedido', '2026-11-27 09:19:25'),
(435, 127, 131, NULL, 'salida', 0.020, 1.888, 1.868, 'Reserva de ingredientes por pedido', '2026-11-27 09:19:25'),
(436, 128, 131, NULL, 'salida', 0.060, 6.635, 6.575, 'Reserva de ingredientes por pedido', '2026-11-27 09:19:25'),
(437, 130, 131, NULL, 'salida', 5.000, 108.000, 103.000, 'Reserva de ingredientes por pedido', '2026-11-27 09:19:25'),
(438, 137, 131, NULL, 'salida', 0.315, 8.875, 8.560, 'Reserva de ingredientes por pedido', '2026-11-27 09:19:25'),
(439, 139, 131, NULL, 'salida', 0.015, 7.916, 7.901, 'Reserva de ingredientes por pedido', '2026-11-27 09:19:25'),
(440, 140, 131, NULL, 'salida', 5.000, 108.000, 103.000, 'Reserva de ingredientes por pedido', '2026-11-27 09:19:25'),
(441, 143, 131, NULL, 'salida', 0.450, 13.570, 13.120, 'Reserva de ingredientes por pedido', '2026-11-27 09:19:25'),
(442, 11, 132, NULL, 'salida', 0.800, 1998.825, 1998.025, 'Reserva de ingredientes por pedido', '2026-11-27 09:39:16'),
(443, 115, 132, NULL, 'salida', 0.225, 6.000, 5.775, 'Reserva de ingredientes por pedido', '2026-11-27 09:39:16'),
(444, 124, 132, NULL, 'salida', 0.175, 6.000, 5.825, 'Reserva de ingredientes por pedido', '2026-11-27 09:39:16'),
(445, 131, 132, NULL, 'salida', 0.650, 16.730, 16.080, 'Reserva de ingredientes por pedido', '2026-11-27 09:39:16'),
(446, 138, 132, NULL, 'salida', 0.125, 5.000, 4.875, 'Reserva de ingredientes por pedido', '2026-11-27 09:39:16'),
(447, 125, NULL, NULL, 'entrada', 10.000, 0.160, 10.160, NULL, '2026-11-27 09:52:23'),
(448, 3, 133, NULL, 'salida', 850.850, 4694.180, 3843.330, 'Reserva de ingredientes por pedido', '2026-11-27 09:56:32'),
(449, 4, 133, NULL, 'salida', 300.450, 2867.210, 2566.760, 'Reserva de ingredientes por pedido', '2026-11-27 09:56:32'),
(450, 6, 133, NULL, 'salida', 250.000, 2250.000, 2000.000, 'Reserva de ingredientes por pedido', '2026-11-27 09:56:32'),
(451, 113, 133, NULL, 'salida', 0.120, 7.544, 7.424, 'Reserva de ingredientes por pedido', '2026-11-27 09:56:32'),
(452, 114, 133, NULL, 'salida', 0.125, 4.880, 4.755, 'Reserva de ingredientes por pedido', '2026-11-27 09:56:32'),
(453, 117, 133, NULL, 'salida', 1.100, 26.370, 25.270, 'Reserva de ingredientes por pedido', '2026-11-27 09:56:32'),
(454, 120, 133, NULL, 'salida', 0.150, 14.425, 14.275, 'Reserva de ingredientes por pedido', '2026-11-27 09:56:32'),
(455, 125, 133, NULL, 'salida', 1.800, 10.160, 8.360, 'Reserva de ingredientes por pedido', '2026-11-27 09:56:32'),
(456, 126, 133, NULL, 'salida', 0.250, 9.920, 9.670, 'Reserva de ingredientes por pedido', '2026-11-27 09:56:32'),
(457, 127, 133, NULL, 'salida', 0.040, 1.868, 1.828, 'Reserva de ingredientes por pedido', '2026-11-27 09:56:32'),
(458, 134, 133, NULL, 'salida', 0.200, 12.000, 11.800, 'Reserva de ingredientes por pedido', '2026-11-27 09:56:32'),
(459, 139, 133, NULL, 'salida', 0.030, 7.901, 7.871, 'Reserva de ingredientes por pedido', '2026-11-27 09:56:32'),
(460, 143, 133, NULL, 'salida', 0.900, 13.120, 12.220, 'Reserva de ingredientes por pedido', '2026-11-27 09:56:32'),
(461, 3, 134, NULL, 'salida', 0.170, 3843.330, 3843.160, 'Reserva de ingredientes por pedido', '2026-11-27 10:43:20'),
(462, 4, 134, NULL, 'salida', 0.090, 2566.760, 2566.670, 'Reserva de ingredientes por pedido', '2026-11-27 10:43:20'),
(463, 113, 134, NULL, 'salida', 0.012, 7.424, 7.412, 'Reserva de ingredientes por pedido', '2026-11-27 10:43:20'),
(464, 117, 134, NULL, 'salida', 0.110, 25.270, 25.160, 'Reserva de ingredientes por pedido', '2026-11-27 10:43:20'),
(465, 125, 134, NULL, 'salida', 0.180, 8.360, 8.180, 'Reserva de ingredientes por pedido', '2026-11-27 10:43:20'),
(466, 127, 134, NULL, 'salida', 0.004, 1.828, 1.824, 'Reserva de ingredientes por pedido', '2026-11-27 10:43:20'),
(467, 139, 134, NULL, 'salida', 0.003, 7.871, 7.868, 'Reserva de ingredientes por pedido', '2026-11-27 10:43:20'),
(468, 143, 134, NULL, 'salida', 0.090, 12.220, 12.130, 'Reserva de ingredientes por pedido', '2026-11-27 10:43:20'),
(469, 3, 135, NULL, 'salida', 0.850, 3843.160, 3842.310, 'Reserva de ingredientes por pedido', '2026-11-27 14:09:01'),
(470, 4, 135, NULL, 'salida', 0.450, 2566.670, 2566.220, 'Reserva de ingredientes por pedido', '2026-11-27 14:09:01'),
(471, 113, 135, NULL, 'salida', 0.060, 7.412, 7.352, 'Reserva de ingredientes por pedido', '2026-11-27 14:09:01'),
(472, 117, 135, NULL, 'salida', 0.550, 25.160, 24.610, 'Reserva de ingredientes por pedido', '2026-11-27 14:09:01'),
(473, 125, 135, NULL, 'salida', 0.900, 8.180, 7.280, 'Reserva de ingredientes por pedido', '2026-11-27 14:09:01'),
(474, 127, 135, NULL, 'salida', 0.020, 1.824, 1.804, 'Reserva de ingredientes por pedido', '2026-11-27 14:09:01'),
(475, 139, 135, NULL, 'salida', 0.015, 7.868, 7.853, 'Reserva de ingredientes por pedido', '2026-11-27 14:09:01'),
(476, 143, 135, NULL, 'salida', 0.450, 12.130, 11.680, 'Reserva de ingredientes por pedido', '2026-11-27 14:09:01');

INSERT INTO `movimientos_productos_terminados` (`id_movimiento`, `id_producto`, `tipo`, `cantidad`, `stock_anterior`, `stock_nuevo`, `motivo`, `fecha`, `id_pedido`) VALUES
(1, 7, 'entrada', 10.000, 0.000, 10.000, 'reestock', '2026-11-23 00:17:03', NULL),
(2, 7, 'salida', 1.000, 10.000, 9.000, 'Reserva de bebida por pedido', '2026-11-23 00:17:51', 96),
(3, 7, 'salida', 1.000, 9.000, 8.000, 'Reserva de bebida por pedido', '2026-11-23 00:19:57', 97),
(4, 7, 'entrada', 1.000, 8.000, 9.000, 'Devolución de bebida por cancelación', '2026-11-23 00:29:36', 97),
(5, 7, 'salida', 1.000, 9.000, 8.000, 'Reserva de bebida por pedido', '2026-11-23 09:25:42', 98),
(6, 7, 'entrada', 1.000, 8.000, 9.000, 'Devolución de bebida por cancelación', '2026-11-23 09:33:02', 98),
(7, 7, 'salida', 1.000, 9.000, 8.000, 'Reserva de bebida por pedido', '2026-11-23 09:41:22', 99),
(8, 7, 'entrada', 1.000, 8.000, 9.000, 'Devolución de bebida por cancelación', '2026-11-23 09:52:00', 99),
(9, 7, 'salida', 1.000, 9.000, 8.000, 'Reserva de bebida por pedido', '2026-11-23 09:52:46', 100),
(10, 7, 'entrada', 1.000, 8.000, 9.000, 'Devolución de bebida por cancelación', '2026-11-23 10:00:22', 100),
(11, 7, 'salida', 1.000, 9.000, 8.000, 'Reserva de bebida por pedido', '2026-11-23 10:01:10', 101),
(12, 7, 'entrada', 1.000, 8.000, 9.000, 'Devolución de bebida por cancelación', '2026-11-23 10:13:02', 101),
(13, 7, 'salida', 1.000, 9.000, 8.000, 'Reserva de bebida por pedido', '2026-11-23 10:50:55', 105),
(14, 7, 'salida', 1.000, 8.000, 7.000, 'Reserva de bebida por pedido', '2026-11-23 10:52:10', 106),
(15, 8, 'entrada', 10.000, 0.000, 10.000, 'reestock', '2026-11-23 11:06:22', NULL),
(16, 9, 'entrada', 10.000, 0.000, 10.000, 'reestock', '2026-11-23 11:06:29', NULL),
(17, 10, 'entrada', 10.000, 0.000, 10.000, 'reestock', '2026-11-23 11:06:36', NULL),
(18, 11, 'entrada', 10.000, 0.000, 10.000, 'reestock', '2026-11-23 11:06:43', NULL),
(19, 5, 'entrada', 10.000, 0.000, 10.000, 'reestock', '2026-11-23 11:06:49', NULL),
(20, 6, 'entrada', 2.000, 0.000, 2.000, 'reestock', '2026-11-23 11:22:50', NULL),
(21, 6, 'salida', 2.000, 2.000, 0.000, 'caducidad pasada', '2026-11-23 11:23:34', NULL),
(22, 5, 'salida', 1.000, 30.000, 29.000, 'Reserva de bebida por pedido', '2026-11-23 11:50:55', 107),
(23, 5, 'salida', 3.000, 29.000, 26.000, 'Reserva de bebida por pedido', '2026-11-23 11:58:18', 108),
(24, 5, 'salida', 3.000, 26.000, 23.000, 'Reserva de bebida por pedido', '2026-11-23 13:34:26', 109),
(25, 10, 'salida', 3.000, 30.000, 27.000, 'Reserva de bebida por pedido', '2026-11-23 13:36:24', 110),
(26, 9, 'salida', 3.000, 30.000, 27.000, 'Reserva de bebida por pedido', '2026-11-23 13:37:05', 111),
(27, 7, 'salida', 1.000, 30.000, 29.000, 'Reserva de bebida por pedido', '2026-11-23 13:44:52', 112),
(28, 8, 'salida', 1.000, 30.000, 29.000, 'Reserva de bebida por pedido', '2026-11-23 13:44:52', 112),
(29, 9, 'salida', 1.000, 27.000, 26.000, 'Reserva de bebida por pedido', '2026-11-23 13:44:52', 112),
(30, 5, 'salida', 1.000, 23.000, 22.000, 'Reserva de bebida por pedido', '2026-11-23 13:45:46', 113),
(31, 7, 'salida', 1.000, 29.000, 28.000, 'Reserva de bebida por pedido', '2026-11-23 13:45:46', 113),
(32, 8, 'salida', 1.000, 29.000, 28.000, 'Reserva de bebida por pedido', '2026-11-23 14:20:12', 116),
(33, 9, 'salida', 1.000, 26.000, 25.000, 'Reserva de bebida por pedido', '2026-11-23 14:20:12', 116),
(34, 10, 'salida', 1.000, 27.000, 26.000, 'Reserva de bebida por pedido', '2026-11-23 14:20:12', 116),
(35, 5, 'salida', 1.000, 22.000, 21.000, 'Reserva de bebida por pedido', '2026-11-23 15:35:55', 120),
(36, 9, 'salida', 1.000, 25.000, 24.000, 'Reserva de bebida por pedido', '2026-11-23 15:48:03', 122),
(37, 7, 'salida', 1.000, 28.000, 27.000, 'Reserva de bebida por pedido', '2026-11-23 17:46:08', 123),
(38, 5, 'salida', 1.000, 21.000, 20.000, 'Reserva de bebida por pedido', '2026-11-23 18:26:03', 125),
(39, 5, 'salida', 5.000, 20.000, 15.000, 'Reserva de bebida por pedido', '2026-11-27 09:19:25', 131),
(40, 5, 'salida', 5.000, 15.000, 10.000, 'Reserva de bebida por pedido', '2026-11-27 09:56:32', 133),
(41, 7, 'salida', 5.000, 27.000, 22.000, 'Reserva de bebida por pedido', '2026-11-27 09:56:32', 133);

INSERT INTO `pagos` (`id_pago`, `id_venta`, `id_metodo`, `monto`, `fecha`, `referencia`, `estado`) VALUES
(1, 1, 1, 139.00, '2026-11-20 22:47:46', NULL, 'completado'),
(2, 2, 2, 149.00, '2026-11-20 22:47:50', NULL, 'completado'),
(3, 3, 3, 338.00, '2026-11-20 23:49:23', NULL, 'completado'),
(4, 4, 1, 139.00, '2026-09-08 13:56:00', 'DEMO-PAGO-4', 'completado'),
(5, 5, 1, 447.00, '2026-09-18 19:19:00', 'DEMO-PAGO-5', 'completado'),
(6, 6, 3, 169.00, '2026-09-16 18:23:00', 'DEMO-PAGO-6', 'completado'),
(7, 7, 2, 278.00, '2026-09-23 15:59:00', 'DEMO-PAGO-7', 'completado'),
(8, 8, 2, 169.00, '2026-09-22 20:47:00', 'DEMO-PAGO-8', 'completado'),
(9, 9, 1, 507.00, '2026-09-08 12:40:00', 'DEMO-PAGO-9', 'completado'),
(10, 10, 1, 139.00, '2026-09-03 17:29:00', 'DEMO-PAGO-10', 'completado'),
(11, 11, 3, 149.00, '2026-09-02 11:42:00', 'DEMO-PAGO-11', 'completado'),
(12, 12, 1, 149.00, '2026-09-01 11:59:00', 'DEMO-PAGO-12', 'completado'),
(13, 13, 1, 149.00, '2026-09-27 14:12:00', 'DEMO-PAGO-13', 'completado'),
(14, 14, 2, 298.00, '2026-09-04 14:12:00', 'DEMO-PAGO-14', 'completado'),
(15, 15, 1, 149.00, '2026-09-23 22:10:00', 'DEMO-PAGO-15', 'completado'),
(16, 16, 2, 169.00, '2026-09-05 12:08:00', 'DEMO-PAGO-16', 'completado'),
(17, 17, 2, 139.00, '2026-09-07 14:19:00', 'DEMO-PAGO-17', 'completado'),
(18, 18, 2, 139.00, '2026-09-03 16:11:00', 'DEMO-PAGO-18', 'completado'),
(19, 19, 2, 139.00, '2026-09-06 18:50:00', 'DEMO-PAGO-19', 'completado'),
(20, 20, 3, 169.00, '2026-09-03 12:10:00', 'DEMO-PAGO-20', 'completado'),
(21, 21, 3, 149.00, '2026-09-27 21:02:00', 'DEMO-PAGO-21', 'completado'),
(22, 22, 2, 507.00, '2026-09-27 17:53:00', 'DEMO-PAGO-22', 'completado'),
(23, 23, 2, 298.00, '2026-09-11 19:59:00', 'DEMO-PAGO-23', 'completado'),
(24, 24, 2, 278.00, '2026-09-09 18:01:00', 'DEMO-PAGO-24', 'completado'),
(25, 25, 2, 149.00, '2026-09-11 11:42:00', 'DEMO-PAGO-25', 'completado'),
(26, 26, 2, 149.00, '2026-09-02 14:24:00', 'DEMO-PAGO-26', 'completado'),
(27, 27, 1, 278.00, '2026-09-02 21:07:00', 'DEMO-PAGO-27', 'completado'),
(28, 28, 3, 149.00, '2026-09-25 18:49:00', 'DEMO-PAGO-28', 'completado'),
(29, 29, 1, 139.00, '2026-09-26 12:56:00', 'DEMO-PAGO-29', 'completado'),
(30, 30, 3, 149.00, '2026-09-15 17:26:00', 'DEMO-PAGO-30', 'completado'),
(31, 31, 2, 417.00, '2026-09-02 22:04:00', 'DEMO-PAGO-31', 'completado'),
(32, 32, 1, 139.00, '2026-09-12 13:13:00', 'DEMO-PAGO-32', 'completado'),
(33, 33, 1, 338.00, '2026-09-21 17:30:00', 'DEMO-PAGO-33', 'completado'),
(34, 34, 1, 298.00, '2026-10-17 22:00:00', 'DEMO-PAGO-34', 'completado'),
(35, 35, 2, 298.00, '2026-10-07 17:15:00', 'DEMO-PAGO-35', 'completado'),
(36, 36, 2, 169.00, '2026-10-05 21:47:00', 'DEMO-PAGO-36', 'completado'),
(37, 37, 2, 298.00, '2026-10-22 14:00:00', 'DEMO-PAGO-37', 'completado'),
(38, 38, 2, 278.00, '2026-10-18 18:58:00', 'DEMO-PAGO-38', 'completado'),
(39, 39, 1, 338.00, '2026-10-08 20:36:00', 'DEMO-PAGO-39', 'completado'),
(40, 40, 3, 338.00, '2026-10-13 16:12:00', 'DEMO-PAGO-40', 'completado'),
(41, 41, 1, 447.00, '2026-10-12 15:23:00', 'DEMO-PAGO-41', 'completado'),
(42, 42, 2, 139.00, '2026-10-01 20:08:00', 'DEMO-PAGO-42', 'completado'),
(43, 43, 2, 169.00, '2026-10-03 22:16:00', 'DEMO-PAGO-43', 'completado'),
(44, 44, 2, 60.00, '2026-10-09 22:29:00', 'DEMO-PAGO-44', 'completado'),
(45, 45, 1, 298.00, '2026-10-15 17:32:00', 'DEMO-PAGO-45', 'completado'),
(46, 46, 1, 298.00, '2026-10-20 18:44:00', 'DEMO-PAGO-46', 'completado'),
(47, 47, 1, 149.00, '2026-10-21 17:24:00', 'DEMO-PAGO-47', 'completado'),
(48, 48, 1, 169.00, '2026-10-02 15:10:00', 'DEMO-PAGO-48', 'completado'),
(49, 49, 3, 139.00, '2026-10-08 22:26:00', 'DEMO-PAGO-49', 'completado'),
(50, 50, 1, 169.00, '2026-10-13 19:46:00', 'DEMO-PAGO-50', 'completado'),
(51, 51, 1, 447.00, '2026-10-25 21:26:00', 'DEMO-PAGO-51', 'completado'),
(52, 52, 3, 139.00, '2026-10-20 18:16:00', 'DEMO-PAGO-52', 'completado'),
(53, 53, 1, 447.00, '2026-10-14 17:29:00', 'DEMO-PAGO-53', 'completado'),
(54, 54, 3, 417.00, '2026-10-12 17:57:00', 'DEMO-PAGO-54', 'completado'),
(55, 55, 1, 298.00, '2026-10-18 18:20:00', 'DEMO-PAGO-55', 'completado'),
(56, 56, 2, 169.00, '2026-10-15 22:03:00', 'DEMO-PAGO-56', 'completado'),
(57, 57, 1, 507.00, '2026-10-17 11:32:00', 'DEMO-PAGO-57', 'completado'),
(58, 58, 2, 169.00, '2026-10-07 21:13:00', 'DEMO-PAGO-58', 'completado'),
(59, 59, 3, 338.00, '2026-10-15 17:22:00', 'DEMO-PAGO-59', 'completado'),
(60, 60, 1, 169.00, '2026-10-21 17:45:00', 'DEMO-PAGO-60', 'completado'),
(61, 61, 2, 417.00, '2026-10-12 17:17:00', 'DEMO-PAGO-61', 'completado'),
(62, 62, 3, 60.00, '2026-10-07 14:27:00', 'DEMO-PAGO-62', 'completado'),
(63, 63, 2, 169.00, '2026-10-15 19:41:00', 'DEMO-PAGO-63', 'completado'),
(64, 64, 1, 278.00, '2026-11-16 13:30:00', 'DEMO-PAGO-64', 'completado'),
(65, 65, 2, 169.00, '2026-11-16 12:12:00', 'DEMO-PAGO-65', 'completado'),
(66, 66, 2, 338.00, '2026-11-14 20:13:00', 'DEMO-PAGO-66', 'completado'),
(67, 67, 1, 149.00, '2026-11-04 14:17:00', 'DEMO-PAGO-67', 'completado'),
(68, 68, 2, 298.00, '2026-11-11 13:10:00', 'DEMO-PAGO-68', 'completado'),
(69, 69, 2, 447.00, '2026-11-18 18:26:00', 'DEMO-PAGO-69', 'completado'),
(70, 70, 2, 169.00, '2026-11-15 16:20:00', 'DEMO-PAGO-70', 'completado'),
(71, 71, 2, 139.00, '2026-11-11 13:41:00', 'DEMO-PAGO-71', 'completado'),
(72, 72, 2, 447.00, '2026-11-02 20:15:00', 'DEMO-PAGO-72', 'completado'),
(73, 73, 2, 298.00, '2026-11-15 13:01:00', 'DEMO-PAGO-73', 'completado'),
(74, 74, 1, 169.00, '2026-11-09 21:11:00', 'DEMO-PAGO-74', 'completado'),
(75, 75, 3, 149.00, '2026-11-08 18:18:00', 'DEMO-PAGO-75', 'completado'),
(76, 76, 2, 169.00, '2026-11-04 19:37:00', 'DEMO-PAGO-76', 'completado'),
(77, 77, 3, 447.00, '2026-11-10 13:42:00', 'DEMO-PAGO-77', 'completado'),
(78, 78, 1, 338.00, '2026-11-16 17:27:00', 'DEMO-PAGO-78', 'completado'),
(79, 79, 2, 447.00, '2026-11-15 13:54:00', 'DEMO-PAGO-79', 'completado'),
(80, 80, 2, 417.00, '2026-11-12 20:46:00', 'DEMO-PAGO-80', 'completado'),
(81, 81, 2, 169.00, '2026-11-02 16:35:00', 'DEMO-PAGO-81', 'completado'),
(82, 82, 1, 417.00, '2026-11-09 20:28:00', 'DEMO-PAGO-82', 'completado'),
(83, 83, 1, 169.00, '2026-11-09 13:42:00', 'DEMO-PAGO-83', 'completado'),
(84, 84, 3, 60.00, '2026-11-14 16:34:00', 'DEMO-PAGO-84', 'completado'),
(85, 85, 2, 298.00, '2026-11-10 21:14:00', 'DEMO-PAGO-85', 'completado'),
(86, 86, 3, 169.00, '2026-11-13 12:42:00', 'DEMO-PAGO-86', 'completado'),
(87, 87, 2, 447.00, '2026-11-02 11:57:00', 'DEMO-PAGO-87', 'completado'),
(88, 88, 2, 298.00, '2026-11-16 20:46:00', 'DEMO-PAGO-88', 'completado'),
(89, 89, 2, 139.00, '2026-11-07 13:02:00', 'DEMO-PAGO-89', 'completado'),
(90, 90, 1, 298.00, '2026-11-15 15:48:00', 'DEMO-PAGO-90', 'completado'),
(91, 91, 2, 169.00, '2026-11-11 14:24:00', 'DEMO-PAGO-91', 'completado'),
(92, 92, 2, 180.00, '2026-11-18 20:37:00', 'DEMO-PAGO-92', 'completado'),
(93, 93, 3, 278.00, '2026-11-06 15:37:00', 'DEMO-PAGO-93', 'completado'),
(94, 94, 3, 169.00, '2026-11-23 13:54:57', NULL, 'completado');

INSERT INTO `pedidos` (`id_pedido`, `folio`, `id_usuario`, `cliente_nombre`, `direccion_entrega`, `fecha`, `canal`, `estado`, `estado_pago`, `metodo_pago`, `subtotal`, `iva`, `porcentaje_iva`, `total`, `seguimiento_token`, `motivo_cancelacion`, `cancelado_por`, `solicitud_estado`, `solicitud_motivo`, `solicitud_por`, `solicitud_fecha`, `solicitud_respuesta`, `solicitud_destino`, `solicitud_resuelto_por`, `solicitud_resuelto_fecha`) VALUES
(1, 'PT-20261120-00001', NULL, 'Comensal Demo 1', NULL, '2026-11-20 21:42:43', 'sucursal', 'entregado', 'pendiente', NULL, 128.45, 20.55, 16.00, 149.00, NULL, NULL, NULL, NULL, NULL, NULL, NULL, NULL, NULL, NULL, NULL),
(2, 'PT-20261120-00002', NULL, 'Comensal Demo 2', NULL, '2026-11-20 21:56:00', 'sucursal', 'entregado', 'pendiente', NULL, 119.83, 19.17, 16.00, 139.00, NULL, NULL, NULL, NULL, NULL, NULL, NULL, NULL, NULL, NULL, NULL),
(3, 'PT-20261120-00003', NULL, 'Comensal Demo 3', NULL, '2026-11-20 22:35:15', 'sucursal', 'entregado', 'pendiente', NULL, 291.38, 46.62, 16.00, 338.00, NULL, NULL, NULL, NULL, NULL, NULL, NULL, NULL, NULL, NULL, NULL),
(4, 'PT-20261120-00004', NULL, 'Comensal Demo 4', 'Dirección de demostración 4', '2026-11-20 23:53:35', 'domicilio', 'entregado', 'pendiente', NULL, 359.48, 57.52, 16.00, 417.00, NULL, NULL, NULL, NULL, NULL, NULL, NULL, NULL, NULL, NULL, NULL),
(5, 'DEMO-202609-001', NULL, 'Comensal Demo 5', 'Dirección de demostración 5', '2026-09-08 13:26:00', 'domicilio', 'entregado', 'pendiente', NULL, 119.83, 19.17, 16.00, 139.00, NULL, NULL, NULL, NULL, NULL, NULL, NULL, NULL, NULL, NULL, NULL),
(6, 'DEMO-202609-002', NULL, 'Comensal Demo 6', NULL, '2026-09-18 18:49:00', 'sucursal', 'entregado', 'pendiente', NULL, 385.34, 61.66, 16.00, 447.00, NULL, NULL, NULL, NULL, NULL, NULL, NULL, NULL, NULL, NULL, NULL),
(7, 'DEMO-202609-003', NULL, 'Comensal Demo 7', NULL, '2026-09-16 17:53:00', 'sucursal', 'entregado', 'pendiente', NULL, 145.69, 23.31, 16.00, 169.00, NULL, NULL, NULL, NULL, NULL, NULL, NULL, NULL, NULL, NULL, NULL),
(8, 'DEMO-202609-004', NULL, 'Comensal Demo 8', NULL, '2026-09-23 15:29:00', 'sucursal', 'entregado', 'pendiente', NULL, 239.66, 38.34, 16.00, 278.00, NULL, NULL, NULL, NULL, NULL, NULL, NULL, NULL, NULL, NULL, NULL),
(9, 'DEMO-202609-005', NULL, 'Comensal Demo 9', NULL, '2026-09-22 20:17:00', 'sucursal', 'entregado', 'pendiente', NULL, 145.69, 23.31, 16.00, 169.00, NULL, NULL, NULL, NULL, NULL, NULL, NULL, NULL, NULL, NULL, NULL),
(10, 'DEMO-202609-006', NULL, 'Comensal Demo 10', NULL, '2026-09-08 12:10:00', 'sucursal', 'entregado', 'pendiente', NULL, 437.07, 69.93, 16.00, 507.00, NULL, NULL, NULL, NULL, NULL, NULL, NULL, NULL, NULL, NULL, NULL),
(11, 'DEMO-202609-007', NULL, 'Comensal Demo 11', 'Dirección de demostración 11', '2026-09-03 16:59:00', 'domicilio', 'entregado', 'pendiente', NULL, 119.83, 19.17, 16.00, 139.00, NULL, NULL, NULL, NULL, NULL, NULL, NULL, NULL, NULL, NULL, NULL),
(12, 'DEMO-202609-008', NULL, 'Comensal Demo 12', 'Dirección de demostración 12', '2026-09-02 11:12:00', 'domicilio', 'entregado', 'pendiente', NULL, 128.45, 20.55, 16.00, 149.00, NULL, NULL, NULL, NULL, NULL, NULL, NULL, NULL, NULL, NULL, NULL),
(13, 'DEMO-202609-009', NULL, 'Comensal Demo 13', NULL, '2026-09-01 11:29:00', 'sucursal', 'entregado', 'pendiente', NULL, 128.45, 20.55, 16.00, 149.00, NULL, NULL, NULL, NULL, NULL, NULL, NULL, NULL, NULL, NULL, NULL),
(14, 'DEMO-202609-010', NULL, 'Comensal Demo 14', NULL, '2026-09-27 13:42:00', 'sucursal', 'entregado', 'pendiente', NULL, 128.45, 20.55, 16.00, 149.00, NULL, NULL, NULL, NULL, NULL, NULL, NULL, NULL, NULL, NULL, NULL),
(15, 'DEMO-202609-011', NULL, 'Comensal Demo 15', 'Dirección de demostración 15', '2026-09-04 13:42:00', 'domicilio', 'entregado', 'pendiente', NULL, 256.90, 41.10, 16.00, 298.00, NULL, NULL, NULL, NULL, NULL, NULL, NULL, NULL, NULL, NULL, NULL),
(16, 'DEMO-202609-012', NULL, 'Comensal Demo 16', NULL, '2026-09-23 21:40:00', 'sucursal', 'entregado', 'pendiente', NULL, 128.45, 20.55, 16.00, 149.00, NULL, NULL, NULL, NULL, NULL, NULL, NULL, NULL, NULL, NULL, NULL),
(17, 'DEMO-202609-013', NULL, 'Comensal Demo 17', NULL, '2026-09-05 11:38:00', 'sucursal', 'entregado', 'pendiente', NULL, 145.69, 23.31, 16.00, 169.00, NULL, NULL, NULL, NULL, NULL, NULL, NULL, NULL, NULL, NULL, NULL),
(18, 'DEMO-202609-014', NULL, 'Comensal Demo 18', 'Dirección de demostración 18', '2026-09-07 13:49:00', 'domicilio', 'entregado', 'pendiente', NULL, 119.83, 19.17, 16.00, 139.00, NULL, NULL, NULL, NULL, NULL, NULL, NULL, NULL, NULL, NULL, NULL),
(19, 'DEMO-202609-015', NULL, 'Comensal Demo 19', NULL, '2026-09-03 15:41:00', 'sucursal', 'entregado', 'pendiente', NULL, 119.83, 19.17, 16.00, 139.00, NULL, NULL, NULL, NULL, NULL, NULL, NULL, NULL, NULL, NULL, NULL),
(20, 'DEMO-202609-016', NULL, 'Comensal Demo 20', NULL, '2026-09-06 18:20:00', 'sucursal', 'entregado', 'pendiente', NULL, 119.83, 19.17, 16.00, 139.00, NULL, NULL, NULL, NULL, NULL, NULL, NULL, NULL, NULL, NULL, NULL),
(21, 'DEMO-202609-017', NULL, 'Comensal Demo 21', NULL, '2026-09-03 11:40:00', 'sucursal', 'entregado', 'pendiente', NULL, 145.69, 23.31, 16.00, 169.00, NULL, NULL, NULL, NULL, NULL, NULL, NULL, NULL, NULL, NULL, NULL),
(22, 'DEMO-202609-018', NULL, 'Comensal Demo 22', 'Dirección de demostración 22', '2026-09-27 20:32:00', 'domicilio', 'entregado', 'pendiente', NULL, 128.45, 20.55, 16.00, 149.00, NULL, NULL, NULL, NULL, NULL, NULL, NULL, NULL, NULL, NULL, NULL),
(23, 'DEMO-202609-019', NULL, 'Comensal Demo 23', NULL, '2026-09-27 17:23:00', 'sucursal', 'entregado', 'pendiente', NULL, 437.07, 69.93, 16.00, 507.00, NULL, NULL, NULL, NULL, NULL, NULL, NULL, NULL, NULL, NULL, NULL),
(24, 'DEMO-202609-020', NULL, 'Comensal Demo 24', NULL, '2026-09-11 19:29:00', 'sucursal', 'entregado', 'pendiente', NULL, 256.90, 41.10, 16.00, 298.00, NULL, NULL, NULL, NULL, NULL, NULL, NULL, NULL, NULL, NULL, NULL),
(25, 'DEMO-202609-021', NULL, 'Comensal Demo 25', NULL, '2026-09-09 17:31:00', 'sucursal', 'entregado', 'pendiente', NULL, 239.66, 38.34, 16.00, 278.00, NULL, NULL, NULL, NULL, NULL, NULL, NULL, NULL, NULL, NULL, NULL),
(26, 'DEMO-202609-022', NULL, 'Comensal Demo 26', 'Dirección de demostración 26', '2026-09-11 11:12:00', 'domicilio', 'entregado', 'pendiente', NULL, 128.45, 20.55, 16.00, 149.00, NULL, NULL, NULL, NULL, NULL, NULL, NULL, NULL, NULL, NULL, NULL),
(27, 'DEMO-202609-023', NULL, 'Comensal Demo 27', NULL, '2026-09-02 13:54:00', 'sucursal', 'entregado', 'pendiente', NULL, 128.45, 20.55, 16.00, 149.00, NULL, NULL, NULL, NULL, NULL, NULL, NULL, NULL, NULL, NULL, NULL),
(28, 'DEMO-202609-024', NULL, 'Comensal Demo 28', NULL, '2026-09-02 20:37:00', 'sucursal', 'entregado', 'pendiente', NULL, 239.66, 38.34, 16.00, 278.00, NULL, NULL, NULL, NULL, NULL, NULL, NULL, NULL, NULL, NULL, NULL),
(29, 'DEMO-202609-025', NULL, 'Comensal Demo 29', NULL, '2026-09-25 18:19:00', 'sucursal', 'entregado', 'pendiente', NULL, 128.45, 20.55, 16.00, 149.00, NULL, NULL, NULL, NULL, NULL, NULL, NULL, NULL, NULL, NULL, NULL),
(30, 'DEMO-202609-026', NULL, 'Comensal Demo 30', 'Dirección de demostración 30', '2026-09-26 12:26:00', 'domicilio', 'entregado', 'pendiente', NULL, 119.83, 19.17, 16.00, 139.00, NULL, NULL, NULL, NULL, NULL, NULL, NULL, NULL, NULL, NULL, NULL),
(31, 'DEMO-202609-027', NULL, 'Comensal Demo 31', 'Dirección de demostración 31', '2026-09-15 16:56:00', 'domicilio', 'entregado', 'pendiente', NULL, 128.45, 20.55, 16.00, 149.00, NULL, NULL, NULL, NULL, NULL, NULL, NULL, NULL, NULL, NULL, NULL),
(32, 'DEMO-202609-028', NULL, 'Comensal Demo 32', NULL, '2026-09-02 21:34:00', 'sucursal', 'entregado', 'pendiente', NULL, 359.48, 57.52, 16.00, 417.00, NULL, NULL, NULL, NULL, NULL, NULL, NULL, NULL, NULL, NULL, NULL),
(33, 'DEMO-202609-029', NULL, 'Comensal Demo 33', NULL, '2026-09-12 12:43:00', 'sucursal', 'entregado', 'pendiente', NULL, 119.83, 19.17, 16.00, 139.00, NULL, NULL, NULL, NULL, NULL, NULL, NULL, NULL, NULL, NULL, NULL),
(34, 'DEMO-202609-030', NULL, 'Comensal Demo 34', NULL, '2026-09-21 17:00:00', 'sucursal', 'entregado', 'pendiente', NULL, 291.38, 46.62, 16.00, 338.00, NULL, NULL, NULL, NULL, NULL, NULL, NULL, NULL, NULL, NULL, NULL),
(35, 'DEMO-202610-001', NULL, 'Comensal Demo 35', 'Dirección de demostración 35', '2026-10-17 21:30:00', 'domicilio', 'entregado', 'pendiente', NULL, 256.90, 41.10, 16.00, 298.00, NULL, NULL, NULL, NULL, NULL, NULL, NULL, NULL, NULL, NULL, NULL),
(36, 'DEMO-202610-002', NULL, 'Comensal Demo 36', NULL, '2026-10-07 16:45:00', 'sucursal', 'entregado', 'pendiente', NULL, 256.90, 41.10, 16.00, 298.00, NULL, NULL, NULL, NULL, NULL, NULL, NULL, NULL, NULL, NULL, NULL),
(37, 'DEMO-202610-003', NULL, 'Comensal Demo 37', NULL, '2026-10-05 21:17:00', 'sucursal', 'entregado', 'pendiente', NULL, 145.69, 23.31, 16.00, 169.00, NULL, NULL, NULL, NULL, NULL, NULL, NULL, NULL, NULL, NULL, NULL),
(38, 'DEMO-202610-004', NULL, 'Comensal Demo 38', 'Dirección de demostración 38', '2026-10-22 13:30:00', 'domicilio', 'entregado', 'pendiente', NULL, 256.90, 41.10, 16.00, 298.00, NULL, NULL, NULL, NULL, NULL, NULL, NULL, NULL, NULL, NULL, NULL),
(39, 'DEMO-202610-005', NULL, 'Comensal Demo 39', NULL, '2026-10-18 18:28:00', 'sucursal', 'entregado', 'pendiente', NULL, 239.66, 38.34, 16.00, 278.00, NULL, NULL, NULL, NULL, NULL, NULL, NULL, NULL, NULL, NULL, NULL),
(40, 'DEMO-202610-006', NULL, 'Comensal Demo 40', NULL, '2026-10-08 20:06:00', 'sucursal', 'entregado', 'pendiente', NULL, 291.38, 46.62, 16.00, 338.00, NULL, NULL, NULL, NULL, NULL, NULL, NULL, NULL, NULL, NULL, NULL),
(41, 'DEMO-202610-007', NULL, 'Comensal Demo 41', NULL, '2026-10-13 15:42:00', 'sucursal', 'entregado', 'pendiente', NULL, 291.38, 46.62, 16.00, 338.00, NULL, NULL, NULL, NULL, NULL, NULL, NULL, NULL, NULL, NULL, NULL),
(42, 'DEMO-202610-008', NULL, 'Comensal Demo 42', 'Dirección de demostración 42', '2026-10-12 14:53:00', 'domicilio', 'entregado', 'pendiente', NULL, 385.34, 61.66, 16.00, 447.00, NULL, NULL, NULL, NULL, NULL, NULL, NULL, NULL, NULL, NULL, NULL),
(43, 'DEMO-202610-009', NULL, 'Comensal Demo 43', NULL, '2026-10-01 19:38:00', 'sucursal', 'entregado', 'pendiente', NULL, 119.83, 19.17, 16.00, 139.00, NULL, NULL, NULL, NULL, NULL, NULL, NULL, NULL, NULL, NULL, NULL),
(44, 'DEMO-202610-010', NULL, 'Comensal Demo 44', NULL, '2026-10-03 21:46:00', 'sucursal', 'entregado', 'pendiente', NULL, 145.69, 23.31, 16.00, 169.00, NULL, NULL, NULL, NULL, NULL, NULL, NULL, NULL, NULL, NULL, NULL),
(45, 'DEMO-202610-011', NULL, 'Comensal Demo 45', 'Dirección de demostración 45', '2026-10-09 21:59:00', 'domicilio', 'entregado', 'pendiente', NULL, 51.72, 8.28, 16.00, 60.00, NULL, NULL, NULL, NULL, NULL, NULL, NULL, NULL, NULL, NULL, NULL),
(46, 'DEMO-202610-012', NULL, 'Comensal Demo 46', 'Dirección de demostración 46', '2026-10-15 17:02:00', 'domicilio', 'entregado', 'pendiente', NULL, 256.90, 41.10, 16.00, 298.00, NULL, NULL, NULL, NULL, NULL, NULL, NULL, NULL, NULL, NULL, NULL),
(47, 'DEMO-202610-013', NULL, 'Comensal Demo 47', NULL, '2026-10-20 18:14:00', 'sucursal', 'entregado', 'pendiente', NULL, 256.90, 41.10, 16.00, 298.00, NULL, NULL, NULL, NULL, NULL, NULL, NULL, NULL, NULL, NULL, NULL),
(48, 'DEMO-202610-014', NULL, 'Comensal Demo 48', 'Dirección de demostración 48', '2026-10-21 16:54:00', 'domicilio', 'entregado', 'pendiente', NULL, 128.45, 20.55, 16.00, 149.00, NULL, NULL, NULL, NULL, NULL, NULL, NULL, NULL, NULL, NULL, NULL),
(49, 'DEMO-202610-015', NULL, 'Comensal Demo 49', 'Dirección de demostración 49', '2026-10-02 14:40:00', 'domicilio', 'entregado', 'pendiente', NULL, 145.69, 23.31, 16.00, 169.00, NULL, NULL, NULL, NULL, NULL, NULL, NULL, NULL, NULL, NULL, NULL),
(50, 'DEMO-202610-016', NULL, 'Comensal Demo 50', NULL, '2026-10-08 21:56:00', 'sucursal', 'entregado', 'pendiente', NULL, 119.83, 19.17, 16.00, 139.00, NULL, NULL, NULL, NULL, NULL, NULL, NULL, NULL, NULL, NULL, NULL),
(51, 'DEMO-202610-017', NULL, 'Comensal Demo 51', NULL, '2026-10-13 19:16:00', 'sucursal', 'entregado', 'pendiente', NULL, 145.69, 23.31, 16.00, 169.00, NULL, NULL, NULL, NULL, NULL, NULL, NULL, NULL, NULL, NULL, NULL),
(52, 'DEMO-202610-018', NULL, 'Comensal Demo 52', NULL, '2026-10-25 20:56:00', 'sucursal', 'entregado', 'pendiente', NULL, 385.34, 61.66, 16.00, 447.00, NULL, NULL, NULL, NULL, NULL, NULL, NULL, NULL, NULL, NULL, NULL),
(53, 'DEMO-202610-019', NULL, 'Comensal Demo 53', NULL, '2026-10-20 17:46:00', 'sucursal', 'entregado', 'pendiente', NULL, 119.83, 19.17, 16.00, 139.00, NULL, NULL, NULL, NULL, NULL, NULL, NULL, NULL, NULL, NULL, NULL),
(54, 'DEMO-202610-020', NULL, 'Comensal Demo 54', NULL, '2026-10-14 16:59:00', 'sucursal', 'entregado', 'pendiente', NULL, 385.34, 61.66, 16.00, 447.00, NULL, NULL, NULL, NULL, NULL, NULL, NULL, NULL, NULL, NULL, NULL),
(55, 'DEMO-202610-021', NULL, 'Comensal Demo 55', NULL, '2026-10-12 17:27:00', 'sucursal', 'entregado', 'pendiente', NULL, 359.48, 57.52, 16.00, 417.00, NULL, NULL, NULL, NULL, NULL, NULL, NULL, NULL, NULL, NULL, NULL),
(56, 'DEMO-202610-022', NULL, 'Comensal Demo 56', 'Dirección de demostración 56', '2026-10-18 17:50:00', 'domicilio', 'entregado', 'pendiente', NULL, 256.90, 41.10, 16.00, 298.00, NULL, NULL, NULL, NULL, NULL, NULL, NULL, NULL, NULL, NULL, NULL),
(57, 'DEMO-202610-023', NULL, 'Comensal Demo 57', NULL, '2026-10-15 21:33:00', 'sucursal', 'entregado', 'pendiente', NULL, 145.69, 23.31, 16.00, 169.00, NULL, NULL, NULL, NULL, NULL, NULL, NULL, NULL, NULL, NULL, NULL),
(58, 'DEMO-202610-024', NULL, 'Comensal Demo 58', NULL, '2026-10-17 11:02:00', 'sucursal', 'entregado', 'pendiente', NULL, 437.07, 69.93, 16.00, 507.00, NULL, NULL, NULL, NULL, NULL, NULL, NULL, NULL, NULL, NULL, NULL),
(59, 'DEMO-202610-025', NULL, 'Comensal Demo 59', NULL, '2026-10-07 20:43:00', 'sucursal', 'entregado', 'pendiente', NULL, 145.69, 23.31, 16.00, 169.00, NULL, NULL, NULL, NULL, NULL, NULL, NULL, NULL, NULL, NULL, NULL),
(60, 'DEMO-202610-026', NULL, 'Comensal Demo 60', 'Dirección de demostración 60', '2026-10-15 16:52:00', 'domicilio', 'entregado', 'pendiente', NULL, 291.38, 46.62, 16.00, 338.00, NULL, NULL, NULL, NULL, NULL, NULL, NULL, NULL, NULL, NULL, NULL),
(61, 'DEMO-202610-027', NULL, 'Comensal Demo 61', 'Dirección de demostración 61', '2026-10-21 17:15:00', 'domicilio', 'entregado', 'pendiente', NULL, 145.69, 23.31, 16.00, 169.00, NULL, NULL, NULL, NULL, NULL, NULL, NULL, NULL, NULL, NULL, NULL),
(62, 'DEMO-202610-028', NULL, 'Comensal Demo 62', NULL, '2026-10-12 16:47:00', 'sucursal', 'entregado', 'pendiente', NULL, 359.48, 57.52, 16.00, 417.00, NULL, NULL, NULL, NULL, NULL, NULL, NULL, NULL, NULL, NULL, NULL),
(63, 'DEMO-202610-029', NULL, 'Comensal Demo 63', 'Dirección de demostración 63', '2026-10-07 13:57:00', 'domicilio', 'entregado', 'pendiente', NULL, 51.72, 8.28, 16.00, 60.00, NULL, NULL, NULL, NULL, NULL, NULL, NULL, NULL, NULL, NULL, NULL),
(64, 'DEMO-202610-030', NULL, 'Comensal Demo 64', NULL, '2026-10-15 19:11:00', 'sucursal', 'entregado', 'pendiente', NULL, 145.69, 23.31, 16.00, 169.00, NULL, NULL, NULL, NULL, NULL, NULL, NULL, NULL, NULL, NULL, NULL),
(65, 'DEMO-202611-001', NULL, 'Comensal Demo 65', NULL, '2026-11-16 13:00:00', 'sucursal', 'entregado', 'pendiente', NULL, 239.66, 38.34, 16.00, 278.00, NULL, NULL, NULL, NULL, NULL, NULL, NULL, NULL, NULL, NULL, NULL),
(66, 'DEMO-202611-002', NULL, 'Comensal Demo 66', NULL, '2026-11-16 11:42:00', 'sucursal', 'entregado', 'pendiente', NULL, 145.69, 23.31, 16.00, 169.00, NULL, NULL, NULL, NULL, NULL, NULL, NULL, NULL, NULL, NULL, NULL),
(67, 'DEMO-202611-003', NULL, 'Comensal Demo 67', NULL, '2026-11-14 19:43:00', 'sucursal', 'entregado', 'pendiente', NULL, 291.38, 46.62, 16.00, 338.00, NULL, NULL, NULL, NULL, NULL, NULL, NULL, NULL, NULL, NULL, NULL),
(68, 'DEMO-202611-004', NULL, 'Comensal Demo 68', NULL, '2026-11-04 13:47:00', 'sucursal', 'entregado', 'pendiente', NULL, 128.45, 20.55, 16.00, 149.00, NULL, NULL, NULL, NULL, NULL, NULL, NULL, NULL, NULL, NULL, NULL),
(69, 'DEMO-202611-005', NULL, 'Comensal Demo 69', 'Dirección de demostración 69', '2026-11-11 12:40:00', 'domicilio', 'entregado', 'pendiente', NULL, 256.90, 41.10, 16.00, 298.00, NULL, NULL, NULL, NULL, NULL, NULL, NULL, NULL, NULL, NULL, NULL),
(70, 'DEMO-202611-006', NULL, 'Comensal Demo 70', NULL, '2026-11-18 17:56:00', 'sucursal', 'entregado', 'pendiente', NULL, 385.34, 61.66, 16.00, 447.00, NULL, NULL, NULL, NULL, NULL, NULL, NULL, NULL, NULL, NULL, NULL),
(71, 'DEMO-202611-007', NULL, 'Comensal Demo 71', NULL, '2026-11-15 15:50:00', 'sucursal', 'entregado', 'pendiente', NULL, 145.69, 23.31, 16.00, 169.00, NULL, NULL, NULL, NULL, NULL, NULL, NULL, NULL, NULL, NULL, NULL),
(72, 'DEMO-202611-008', NULL, 'Comensal Demo 72', 'Dirección de demostración 72', '2026-11-11 13:11:00', 'domicilio', 'entregado', 'pendiente', NULL, 119.83, 19.17, 16.00, 139.00, NULL, NULL, NULL, NULL, NULL, NULL, NULL, NULL, NULL, NULL, NULL),
(73, 'DEMO-202611-009', NULL, 'Comensal Demo 73', 'Dirección de demostración 73', '2026-11-02 19:45:00', 'domicilio', 'entregado', 'pendiente', NULL, 385.34, 61.66, 16.00, 447.00, NULL, NULL, NULL, NULL, NULL, NULL, NULL, NULL, NULL, NULL, NULL),
(74, 'DEMO-202611-010', NULL, 'Comensal Demo 74', NULL, '2026-11-15 12:31:00', 'sucursal', 'entregado', 'pendiente', NULL, 256.90, 41.10, 16.00, 298.00, NULL, NULL, NULL, NULL, NULL, NULL, NULL, NULL, NULL, NULL, NULL),
(75, 'DEMO-202611-011', NULL, 'Comensal Demo 75', NULL, '2026-11-09 20:41:00', 'sucursal', 'entregado', 'pendiente', NULL, 145.69, 23.31, 16.00, 169.00, NULL, NULL, NULL, NULL, NULL, NULL, NULL, NULL, NULL, NULL, NULL),
(76, 'DEMO-202611-012', NULL, 'Comensal Demo 76', 'Dirección de demostración 76', '2026-11-08 17:48:00', 'domicilio', 'entregado', 'pendiente', NULL, 128.45, 20.55, 16.00, 149.00, NULL, NULL, NULL, NULL, NULL, NULL, NULL, NULL, NULL, NULL, NULL),
(77, 'DEMO-202611-013', NULL, 'Comensal Demo 77', 'Dirección de demostración 77', '2026-11-04 19:07:00', 'domicilio', 'entregado', 'pendiente', NULL, 145.69, 23.31, 16.00, 169.00, NULL, NULL, NULL, NULL, NULL, NULL, NULL, NULL, NULL, NULL, NULL),
(78, 'DEMO-202611-014', NULL, 'Comensal Demo 78', NULL, '2026-11-10 13:12:00', 'sucursal', 'entregado', 'pendiente', NULL, 385.34, 61.66, 16.00, 447.00, NULL, NULL, NULL, NULL, NULL, NULL, NULL, NULL, NULL, NULL, NULL),
(79, 'DEMO-202611-015', NULL, 'Comensal Demo 79', NULL, '2026-11-16 16:57:00', 'sucursal', 'entregado', 'pendiente', NULL, 291.38, 46.62, 16.00, 338.00, NULL, NULL, NULL, NULL, NULL, NULL, NULL, NULL, NULL, NULL, NULL),
(80, 'DEMO-202611-016', NULL, 'Comensal Demo 80', NULL, '2026-11-15 13:24:00', 'sucursal', 'entregado', 'pendiente', NULL, 385.34, 61.66, 16.00, 447.00, NULL, NULL, NULL, NULL, NULL, NULL, NULL, NULL, NULL, NULL, NULL),
(81, 'DEMO-202611-017', NULL, 'Comensal Demo 81', 'Dirección de demostración 81', '2026-11-12 20:16:00', 'domicilio', 'entregado', 'pendiente', NULL, 359.48, 57.52, 16.00, 417.00, NULL, NULL, NULL, NULL, NULL, NULL, NULL, NULL, NULL, NULL, NULL),
(82, 'DEMO-202611-018', NULL, 'Comensal Demo 82', NULL, '2026-11-02 16:05:00', 'sucursal', 'entregado', 'pendiente', NULL, 145.69, 23.31, 16.00, 169.00, NULL, NULL, NULL, NULL, NULL, NULL, NULL, NULL, NULL, NULL, NULL),
(83, 'DEMO-202611-019', NULL, 'Comensal Demo 83', NULL, '2026-11-09 19:58:00', 'sucursal', 'entregado', 'pendiente', NULL, 359.48, 57.52, 16.00, 417.00, NULL, NULL, NULL, NULL, NULL, NULL, NULL, NULL, NULL, NULL, NULL),
(84, 'DEMO-202611-020', NULL, 'Comensal Demo 84', NULL, '2026-11-09 13:12:00', 'sucursal', 'entregado', 'pendiente', NULL, 145.69, 23.31, 16.00, 169.00, NULL, NULL, NULL, NULL, NULL, NULL, NULL, NULL, NULL, NULL, NULL),
(85, 'DEMO-202611-021', NULL, 'Comensal Demo 85', NULL, '2026-11-14 16:04:00', 'sucursal', 'entregado', 'pendiente', NULL, 51.72, 8.28, 16.00, 60.00, NULL, NULL, NULL, NULL, NULL, NULL, NULL, NULL, NULL, NULL, NULL),
(86, 'DEMO-202611-022', NULL, 'Comensal Demo 86', 'Dirección de demostración 86', '2026-11-10 20:44:00', 'domicilio', 'entregado', 'pendiente', NULL, 256.90, 41.10, 16.00, 298.00, NULL, NULL, NULL, NULL, NULL, NULL, NULL, NULL, NULL, NULL, NULL),
(87, 'DEMO-202611-023', NULL, 'Comensal Demo 87', 'Dirección de demostración 87', '2026-11-13 12:12:00', 'domicilio', 'entregado', 'pendiente', NULL, 145.69, 23.31, 16.00, 169.00, NULL, NULL, NULL, NULL, NULL, NULL, NULL, NULL, NULL, NULL, NULL),
(88, 'DEMO-202611-024', NULL, 'Comensal Demo 88', NULL, '2026-11-02 11:27:00', 'sucursal', 'entregado', 'pendiente', NULL, 385.34, 61.66, 16.00, 447.00, NULL, NULL, NULL, NULL, NULL, NULL, NULL, NULL, NULL, NULL, NULL),
(89, 'DEMO-202611-025', NULL, 'Comensal Demo 89', NULL, '2026-11-16 20:16:00', 'sucursal', 'entregado', 'pendiente', NULL, 256.90, 41.10, 16.00, 298.00, NULL, NULL, NULL, NULL, NULL, NULL, NULL, NULL, NULL, NULL, NULL),
(90, 'DEMO-202611-026', NULL, 'Comensal Demo 90', NULL, '2026-11-07 12:32:00', 'sucursal', 'entregado', 'pendiente', NULL, 119.83, 19.17, 16.00, 139.00, NULL, NULL, NULL, NULL, NULL, NULL, NULL, NULL, NULL, NULL, NULL),
(91, 'DEMO-202611-027', NULL, 'Comensal Demo 91', NULL, '2026-11-15 15:18:00', 'sucursal', 'entregado', 'pendiente', NULL, 256.90, 41.10, 16.00, 298.00, NULL, NULL, NULL, NULL, NULL, NULL, NULL, NULL, NULL, NULL, NULL),
(92, 'DEMO-202611-028', NULL, 'Comensal Demo 92', NULL, '2026-11-11 13:54:00', 'sucursal', 'entregado', 'pendiente', NULL, 145.69, 23.31, 16.00, 169.00, NULL, NULL, NULL, NULL, NULL, NULL, NULL, NULL, NULL, NULL, NULL),
(93, 'DEMO-202611-029', NULL, 'Comensal Demo 93', NULL, '2026-11-18 20:07:00', 'sucursal', 'entregado', 'pendiente', NULL, 155.17, 24.83, 16.00, 180.00, NULL, NULL, NULL, NULL, NULL, NULL, NULL, NULL, NULL, NULL, NULL),
(94, 'DEMO-202611-030', NULL, 'Comensal Demo 94', NULL, '2026-11-06 15:07:00', 'sucursal', 'entregado', 'pendiente', NULL, 239.66, 38.34, 16.00, 278.00, NULL, NULL, NULL, NULL, NULL, NULL, NULL, NULL, NULL, NULL, NULL),
(95, 'PT-20261121-00095', 1, 'Cliente 1 Demo', 'Dirección de demostración 95', '2026-11-21 09:02:15', 'domicilio', 'entregado', 'pendiente', NULL, 481.03, 76.97, 16.00, 558.00, NULL, NULL, NULL, NULL, NULL, NULL, NULL, NULL, NULL, NULL, NULL),
(96, 'PT-20261123-00096', 2, 'Cliente 2 Demo', 'Dirección de demostración 96', '2026-11-23 00:17:51', 'sucursal', 'entregado', 'pendiente', NULL, 152.59, 24.41, 16.00, 177.00, NULL, NULL, NULL, NULL, NULL, NULL, NULL, NULL, NULL, NULL, NULL),
(97, 'PT-20261123-00097', 3, 'Cliente 3 Demo', 'Dirección de demostración 97', '2026-11-23 00:19:57', 'domicilio', 'cancelado', 'pendiente', NULL, 152.59, 24.41, 16.00, 177.00, NULL, NULL, NULL, NULL, NULL, NULL, NULL, NULL, NULL, NULL, NULL),
(98, 'PT-20261123-00098', 2, 'Cliente 2 Demo', 'Dirección de demostración 98', '2026-11-23 09:25:42', 'sucursal', 'cancelado', 'pendiente', NULL, 143.97, 23.03, 16.00, 167.00, 'a211db4a2acc9b93fe9c5f1df136913b369bbd5845ba42ca0c5937324457afb0', NULL, NULL, NULL, NULL, NULL, NULL, NULL, NULL, NULL, NULL),
(99, 'PT-20261123-00099', 2, 'Cliente 2 Demo', 'Dirección de demostración 99', '2026-11-23 09:41:22', 'sucursal', 'cancelado', 'pendiente', NULL, 152.59, 24.41, 16.00, 177.00, '90bd932d97c779e9b02f1364225ea12294fded18fdef1b7729af300ae443213b', NULL, NULL, NULL, NULL, NULL, NULL, NULL, NULL, NULL, NULL),
(100, 'PT-20261123-00100', 4, 'Cliente 4 Demo', 'Dirección de demostración 100', '2026-11-23 09:52:46', 'sucursal', 'cancelado', 'pendiente', NULL, 152.59, 24.41, 16.00, 177.00, '183df3856426594328bdc39d6740998b538c8983ae916c824f64c4d29c81f112', NULL, NULL, NULL, NULL, NULL, NULL, NULL, NULL, NULL, NULL),
(101, 'PT-20261123-00101', 4, 'Cliente 4 Demo', 'Dirección de demostración 101', '2026-11-23 10:01:10', 'sucursal', 'cancelado', 'pendiente', NULL, 152.59, 24.41, 16.00, 177.00, 'fcc5f9635df1f9e11a92266c6c092282fe6bedb90bd4780eb4de2e76af5057e0', NULL, NULL, NULL, NULL, NULL, NULL, NULL, NULL, NULL, NULL),
(102, 'PT-20261123-00102', 4, 'Cliente 4 Demo', 'Dirección de demostración 102', '2026-11-23 10:16:56', 'domicilio', 'entregado', 'pendiente', NULL, 128.45, 20.55, 16.00, 149.00, '5cab509a76a9933bde71e5125c36a7afa1d88337e0e39637e3a10e2ed2adb38a', NULL, NULL, NULL, NULL, NULL, NULL, NULL, NULL, NULL, NULL),
(103, 'PT-20261123-00103', 4, 'Cliente 4 Demo', 'Dirección de demostración 103', '2026-11-23 10:22:21', 'sucursal', 'entregado', 'pendiente', NULL, 128.45, 20.55, 16.00, 149.00, '51c592290494b970134e30d0be8dfcc2c96f8fc729459d12303b2d4f73c272f2', NULL, NULL, NULL, NULL, NULL, NULL, NULL, NULL, NULL, NULL),
(104, 'PT-20261123-00104', 4, 'Cliente 4 Demo', 'Dirección de demostración 104', '2026-11-23 10:35:58', 'domicilio', 'entregado', 'pendiente', NULL, 145.69, 23.31, 16.00, 169.00, 'd52309d656454d8822d7d764fb69867f723cd61e4c24e6b534a1c49cd104871c', NULL, NULL, NULL, NULL, NULL, NULL, NULL, NULL, NULL, NULL),
(105, 'PT-20261123-00105', 4, 'Cliente 4 Demo', 'Dirección de demostración 105', '2026-11-23 10:50:55', 'sucursal', 'entregado', 'pendiente', NULL, 152.59, 24.41, 16.00, 177.00, '3ae01af6414c6378265b7beef5d1a7c9377a911c8b9613f33c2d03d3c2066f87', NULL, NULL, NULL, NULL, NULL, NULL, NULL, NULL, NULL, NULL),
(106, 'PT-20261123-00106', 4, 'Cliente 4 Demo', 'Dirección de demostración 106', '2026-11-23 10:52:10', 'domicilio', 'entregado', 'pendiente', NULL, 152.59, 24.41, 16.00, 177.00, 'b473ca8107e3e621ceb23c4be8290e5bc576fff15f7c69fd98b413e7f666f3bf', NULL, NULL, NULL, NULL, NULL, NULL, NULL, NULL, NULL, NULL),
(107, 'PT-20261123-00107', 5, 'Cliente 5 Demo', 'Dirección de demostración 107', '2026-11-23 11:50:55', 'sucursal', 'entregado', 'pendiente', NULL, 150.00, 24.00, 16.00, 174.00, '3f84320d8b6f225225ef6ce811d6455e2a7d8a2d103d70511f94ff7bb12ff8f4', NULL, NULL, NULL, NULL, NULL, NULL, NULL, NULL, NULL, NULL),
(108, 'PT-20261123-00108', 6, 'Cliente 6 Demo', 'Dirección de demostración 108', '2026-11-23 11:58:18', 'domicilio', 'entregado', 'pendiente', NULL, 116.38, 18.62, 16.00, 135.00, '3cae5e8cce61ed2ada12df23cbfcaed8676b8186877571d0972f4c9bbdaa298c', NULL, NULL, NULL, NULL, NULL, NULL, NULL, NULL, NULL, NULL),
(109, 'PT-20261123-00109', 6, 'Cliente 6 Demo', 'Dirección de demostración 109', '2026-11-23 13:34:26', 'sucursal', 'entregado', 'pendiente', NULL, 432.76, 69.24, 16.00, 502.00, '63da4ac3823664ae2474338ea17a4b6389775b20cf7c83c2f259cd1f33729812', NULL, NULL, NULL, NULL, NULL, NULL, NULL, NULL, NULL, NULL),
(110, 'PT-20261123-00110', 6, 'Cliente 6 Demo', 'Dirección de demostración 110', '2026-11-23 13:36:24', 'sucursal', 'entregado', 'pendiente', NULL, 124.14, 19.86, 16.00, 144.00, '2d9c67d13a4774c1b213a746cc3c5c78ccf100f12bd92ae5d0614e2e984a8aa1', NULL, NULL, NULL, NULL, NULL, NULL, NULL, NULL, NULL, NULL),
(111, 'PT-20261123-00111', 7, 'Cliente 7 Demo', 'Dirección de demostración 111', '2026-11-23 13:37:05', 'sucursal', 'entregado', 'pendiente', NULL, 569.83, 91.17, 16.00, 661.00, '8f1f8e50ddc4f4df9790af62a2d673546db6d5698778fd380e47c84234f4f331', NULL, NULL, NULL, NULL, NULL, NULL, NULL, NULL, NULL, NULL),
(112, 'PT-20261123-00112', 7, 'Cliente 7 Demo', 'Dirección de demostración 112', '2026-11-23 13:44:52', 'domicilio', 'entregado', 'pendiente', NULL, 368.97, 59.03, 16.00, 428.00, '27261ee832ff468d70808bcafc38d4d93d97b8500c46bdc8d1f637bcaca9c212', NULL, NULL, NULL, NULL, NULL, NULL, NULL, NULL, NULL, NULL),
(113, 'PT-20261123-00113', 8, 'Cliente 8 Demo', 'Dirección de demostración 113', '2026-11-23 13:45:46', 'sucursal', 'entregado', 'pendiente', NULL, 250.86, 40.14, 16.00, 291.00, '19c77545a80cef6ae613d629c8da3421c0846bc4e8b72f06fcde6fe6a2049620', NULL, NULL, NULL, NULL, NULL, NULL, NULL, NULL, NULL, NULL),
(114, 'PT-20261123-00114', 9, 'Cliente 9 Demo', 'Dirección de demostración 114', '2026-11-23 13:52:28', 'domicilio', 'entregado', 'pendiente', NULL, 145.69, 23.31, 16.00, 169.00, 'e832598442e516119baf4c2f0e114b6ac80a153610a081189fe1f29b0cf7bef0', NULL, NULL, NULL, NULL, NULL, NULL, NULL, NULL, NULL, NULL),
(115, 'PT-20261123-00115', 10, 'Cliente 10 Demo', 'Dirección de demostración 115', '2026-11-23 14:13:17', 'domicilio', 'entregado', 'pendiente', 'efectivo', 159.48, 25.52, 16.00, 185.00, 'b17783b79de1eff784792523dae7507d5665817d0137ac8abaa0aabd91e28d62', NULL, NULL, NULL, NULL, NULL, NULL, NULL, NULL, NULL, NULL),
(116, 'PT-20261123-00116', 11, 'Cliente 11 Demo', 'Dirección de demostración 116', '2026-11-23 14:20:12', 'domicilio', 'entregado', 'pendiente', 'efectivo', 301.72, 48.28, 16.00, 350.00, '51ff185ad31ec70b8da99bfb330ef54e6710904883349d9761cd737cfe2d9d26', NULL, NULL, NULL, NULL, NULL, NULL, NULL, NULL, NULL, NULL),
(117, 'PT-20261123-00117', 12, 'Cliente 12 Demo', 'Dirección de demostración 117', '2026-11-23 14:24:17', 'domicilio', 'entregado', 'pendiente', 'tarjeta', 137.07, 21.93, 16.00, 159.00, '5ead6f0a2d99181e76352f4f51b31c0df8302cbeef0a97175ac426962a521069', NULL, NULL, NULL, NULL, NULL, NULL, NULL, NULL, NULL, NULL),
(118, 'PT-20261123-00118', 13, 'Cliente 13 Demo', 'Dirección de demostración 118', '2026-11-23 14:28:14', 'domicilio', 'entregado', 'pendiente', 'efectivo', 17.24, 2.76, 16.00, 20.00, 'a98c2569309f4b3d5d74dc09ffc7c3c21c497d4529e8338fbe1543a8d3478fc7', NULL, NULL, NULL, NULL, NULL, NULL, NULL, NULL, NULL, NULL),
(119, 'PT-20261123-00119', 4, 'Cliente 4 Demo', 'Dirección de demostración 119', '2026-11-23 15:34:19', 'sucursal', 'entregado', 'pendiente', 'efectivo', 99.14, 15.86, 16.00, 115.00, '4e9796917fa906f3e1cbe8d9200dc975d925a9571799df5b17d9a75934d18ed7', NULL, NULL, NULL, NULL, NULL, NULL, NULL, NULL, NULL, NULL),
(120, 'PT-20261123-00120', 14, 'Cliente 14 Demo', 'Dirección de demostración 120', '2026-11-23 15:35:55', 'domicilio', 'entregado', 'pendiente', 'efectivo', 21.55, 3.45, 16.00, 25.00, '998bc2c40e1de7803990d2f7debe91abb85919f46957e5686634396b37f10cbf', NULL, NULL, NULL, NULL, NULL, NULL, NULL, NULL, NULL, NULL),
(121, 'PT-20261123-00121', 4, 'Cliente 4 Demo', 'Dirección de demostración 121', '2026-11-23 15:39:33', 'sucursal', 'entregado', 'pendiente', 'efectivo', 119.83, 19.17, 16.00, 139.00, 'ccbb1b729f0c3a025d20ab63e1dea2f6f13a3d257d6e869049b8ceb81cf305cb', NULL, NULL, NULL, NULL, NULL, NULL, NULL, NULL, NULL, NULL),
(122, 'PT-20261123-00122', 8, 'Cliente 8 Demo', 'Dirección de demostración 122', '2026-11-23 15:48:03', 'sucursal', 'entregado', 'pendiente', 'efectivo', 23.28, 3.72, 16.00, 27.00, 'adb744e2f7be3141cd47ac106b6df45365a80eb8277e85fdfdeede50fbb1ba4d', NULL, NULL, NULL, NULL, NULL, NULL, NULL, NULL, NULL, NULL),
(123, 'PT-20261123-00123', 15, 'Cliente 15 Demo', 'Dirección de demostración 123', '2026-11-23 17:46:08', 'sucursal', 'entregado', 'pendiente', 'efectivo', 41.38, 6.62, 16.00, 48.00, 'de18db928c0359e44a304b3d6bee7ff2f552e2b3f57a1ce83442fc897c792309', NULL, NULL, NULL, NULL, NULL, NULL, NULL, NULL, NULL, NULL),
(124, 'PT-20261123-00124', 16, 'Cliente 16 Demo', 'Dirección de demostración 124', '2026-11-23 17:47:42', 'domicilio', 'entregado', 'pendiente', 'efectivo', 128.45, 20.55, 16.00, 149.00, 'a4cf54711a1628a93c8b6b961a88844219eb61e2197061fc031f3957819890b5', NULL, NULL, NULL, NULL, NULL, NULL, NULL, NULL, NULL, NULL),
(125, 'PT-20261123-00125', 17, 'Cliente 17 Demo', 'Dirección de demostración 125', '2026-11-23 18:26:03', 'sucursal', 'entregado', 'pendiente', 'efectivo', 38.79, 6.21, 16.00, 45.00, '6290a6297c0d873d64b5f89a37c3375ca23860275fd7b561866d36a330633525', NULL, NULL, NULL, NULL, NULL, NULL, NULL, NULL, NULL, NULL),
(126, 'PT-20261123-00126', 18, 'Cliente 18 Demo', 'Dirección de demostración 126', '2026-11-23 18:27:54', 'domicilio', 'entregado', 'pendiente', 'efectivo', 102.59, 16.41, 16.00, 119.00, 'da523ec20aed09b43f79ac3877b05a79ac8864397a22324a05ad188ae41826ae', NULL, NULL, NULL, NULL, NULL, NULL, NULL, NULL, NULL, NULL),
(127, 'PT-20261123-00127', 19, 'Cliente 19 Demo', 'Dirección de demostración 127', '2026-11-23 19:49:57', 'sucursal', 'entregado', 'pendiente', 'efectivo', 119.83, 19.17, 16.00, 139.00, '994496de9a71bb46c5abce279a1ca4d9b76508b263970084177767ac1f48bd6b', NULL, NULL, NULL, NULL, NULL, NULL, NULL, NULL, NULL, NULL),
(128, 'PT-20261123-00128', 20, 'Cliente 20 Demo', 'Dirección de demostración 128', '2026-11-23 19:51:49', 'sucursal', 'entregado', 'pendiente', 'efectivo', 3861.21, 617.79, 16.00, 4479.00, 'e8012f0d4de84baf3ba9affbbd9289d5d30637df833b32dac1f11e986ea0957c', NULL, NULL, NULL, NULL, NULL, NULL, NULL, NULL, NULL, NULL),
(129, 'PT-20261123-00129', 21, 'Cliente 21 Demo', 'Dirección de demostración 129', '2026-11-23 20:15:45', 'domicilio', 'entregado', 'pendiente', 'efectivo', 1379.31, 220.69, 16.00, 1600.00, 'be17c8841a82bef4a19e56150155b031a7ccdaa4db0e7fb86df3d5afd95abc44', NULL, NULL, NULL, NULL, NULL, NULL, NULL, NULL, NULL, NULL),
(130, 'PT-20261126-00130', 2, 'Cliente 2 Demo', 'Dirección de demostración 130', '2026-11-26 19:39:46', 'sucursal', 'entregado', 'pendiente', 'tarjeta', 248.28, 39.72, 16.00, 288.00, '2214b7de7b966f042ccba3d6c82c4d713045b7314dd574ac78639c605e3cb69b', NULL, NULL, NULL, NULL, NULL, NULL, NULL, NULL, NULL, NULL),
(131, 'PT-20261127-00131', 2, 'Cliente 2 Demo', 'Dirección de demostración 131', '2026-11-27 09:19:25', 'sucursal', 'entregado', 'pendiente', 'tarjeta', 1315.52, 210.48, 16.00, 1526.00, '19c493b0d0af3952d40e01743138126335b8a2eb27b21d8819da82aca55c0e4c', NULL, NULL, NULL, NULL, NULL, NULL, NULL, NULL, NULL, NULL),
(132, 'PT-20261127-00132', 2, 'Cliente 2 Demo', 'Dirección de demostración 132', '2026-11-27 09:39:16', 'sucursal', 'entregado', 'pendiente', 'tarjeta', 556.03, 88.97, 16.00, 645.00, 'b6f295bff572849753200432ae8128755d548a1e7f0663719e6b9670b382a643', NULL, NULL, NULL, NULL, NULL, NULL, NULL, NULL, NULL, NULL),
(133, 'PT-20261127-00133', 2, 'Cliente 2 Demo', 'Dirección de demostración 133', '2026-11-27 09:56:32', 'sucursal', 'entregado', 'pendiente', 'tarjeta', 1599.14, 255.86, 16.00, 1855.00, 'c5f15dc36e521d0c21be981f7525dbd1b18aa092d9e0601bfdb42cb822c1850d', NULL, NULL, NULL, NULL, NULL, NULL, NULL, NULL, NULL, NULL),
(134, 'PT-20261127-00134', 2, 'Cliente 2 Demo', 'Dirección de demostración 134', '2026-11-27 10:43:20', 'sucursal', 'cancelado', 'pendiente', 'tarjeta', 128.45, 20.55, 16.00, 149.00, '76203633b01ea0b6bd7beddd81d86eb4b1468d6f12133227b2ba82f9618f1ee6', 'Leve retraso, favor de solicitar la devolución inmediata', 1, 'aprobada', 'C me cayo la pizza mi mai', 1, '2026-11-27 10:49:22', 'Leve retraso, favor de solicitar la devolución inmediata', 'cliente', 1, '2026-11-27 10:49:56'),
(135, 'PT-20261127-00135', 22, 'Cliente 22 Demo', 'Dirección de demostración 135', '2026-11-27 14:09:01', 'sucursal', 'entregado', 'pendiente', 'tarjeta', 642.24, 102.76, 16.00, 745.00, 'e18c726fa7df7de824af286918ce8e03fa22a851fe39319526706d976c9b3340', NULL, NULL, NULL, NULL, NULL, NULL, NULL, NULL, NULL, NULL);

INSERT INTO `pedido_detalles` (`id_detalle`, `id_pedido`, `id_producto`, `nombre`, `cantidad`, `precio_unitario`, `subtotal`) VALUES
(1, 1, 1, 'Pizza Pepperoni', 1, 149.00, 149.00),
(2, 2, 3, 'Hamburguesa Clásica', 1, 139.00, 139.00),
(3, 3, 2, 'Pizza Suprema', 2, 169.00, 338.00),
(4, 4, 3, 'Hamburguesa Clásica', 3, 139.00, 417.00),
(5, 5, 3, 'Hamburguesa Clásica', 1, 139.00, 139.00),
(6, 6, 1, 'Pizza Pepperoni', 3, 149.00, 447.00),
(7, 7, 2, 'Pizza Suprema', 1, 169.00, 169.00),
(8, 8, 3, 'Hamburguesa Clásica', 2, 139.00, 278.00),
(9, 9, 2, 'Pizza Suprema', 1, 169.00, 169.00),
(10, 10, 2, 'Pizza Suprema', 3, 169.00, 507.00),
(11, 11, 3, 'Hamburguesa Clásica', 1, 139.00, 139.00),
(12, 12, 1, 'Pizza Pepperoni', 1, 149.00, 149.00),
(13, 13, 1, 'Pizza Pepperoni', 1, 149.00, 149.00),
(14, 14, 1, 'Pizza Pepperoni', 1, 149.00, 149.00),
(15, 15, 1, 'Pizza Pepperoni', 2, 149.00, 298.00),
(16, 16, 1, 'Pizza Pepperoni', 1, 149.00, 149.00),
(17, 17, 2, 'Pizza Suprema', 1, 169.00, 169.00),
(18, 18, 3, 'Hamburguesa Clásica', 1, 139.00, 139.00),
(19, 19, 3, 'Hamburguesa Clásica', 1, 139.00, 139.00),
(20, 20, 3, 'Hamburguesa Clásica', 1, 139.00, 139.00),
(21, 21, 2, 'Pizza Suprema', 1, 169.00, 169.00),
(22, 22, 1, 'Pizza Pepperoni', 1, 149.00, 149.00),
(23, 23, 2, 'Pizza Suprema', 3, 169.00, 507.00),
(24, 24, 1, 'Pizza Pepperoni', 2, 149.00, 298.00),
(25, 25, 3, 'Hamburguesa Clásica', 2, 139.00, 278.00),
(26, 26, 1, 'Pizza Pepperoni', 1, 149.00, 149.00),
(27, 27, 1, 'Pizza Pepperoni', 1, 149.00, 149.00),
(28, 28, 3, 'Hamburguesa Clásica', 2, 139.00, 278.00),
(29, 29, 1, 'Pizza Pepperoni', 1, 149.00, 149.00),
(30, 30, 3, 'Hamburguesa Clásica', 1, 139.00, 139.00),
(31, 31, 1, 'Pizza Pepperoni', 1, 149.00, 149.00),
(32, 32, 3, 'Hamburguesa Clásica', 3, 139.00, 417.00),
(33, 33, 3, 'Hamburguesa Clásica', 1, 139.00, 139.00),
(34, 34, 2, 'Pizza Suprema', 2, 169.00, 338.00),
(35, 35, 1, 'Pizza Pepperoni', 2, 149.00, 298.00),
(36, 36, 1, 'Pizza Pepperoni', 2, 149.00, 298.00),
(37, 37, 2, 'Pizza Suprema', 1, 169.00, 169.00),
(38, 38, 1, 'Pizza Pepperoni', 2, 149.00, 298.00),
(39, 39, 3, 'Hamburguesa Clásica', 2, 139.00, 278.00),
(40, 40, 2, 'Pizza Suprema', 2, 169.00, 338.00),
(41, 41, 2, 'Pizza Suprema', 2, 169.00, 338.00),
(42, 42, 1, 'Pizza Pepperoni', 3, 149.00, 447.00),
(43, 43, 3, 'Hamburguesa Clásica', 1, 139.00, 139.00),
(44, 44, 2, 'Pizza Suprema', 1, 169.00, 169.00),
(45, 45, 5, 'The besto Cola', 1, 60.00, 60.00),
(46, 46, 1, 'Pizza Pepperoni', 2, 149.00, 298.00),
(47, 47, 1, 'Pizza Pepperoni', 2, 149.00, 298.00),
(48, 48, 1, 'Pizza Pepperoni', 1, 149.00, 149.00),
(49, 49, 2, 'Pizza Suprema', 1, 169.00, 169.00),
(50, 50, 3, 'Hamburguesa Clásica', 1, 139.00, 139.00),
(51, 51, 2, 'Pizza Suprema', 1, 169.00, 169.00),
(52, 52, 1, 'Pizza Pepperoni', 3, 149.00, 447.00),
(53, 53, 3, 'Hamburguesa Clásica', 1, 139.00, 139.00),
(54, 54, 1, 'Pizza Pepperoni', 3, 149.00, 447.00),
(55, 55, 3, 'Hamburguesa Clásica', 3, 139.00, 417.00),
(56, 56, 1, 'Pizza Pepperoni', 2, 149.00, 298.00),
(57, 57, 2, 'Pizza Suprema', 1, 169.00, 169.00),
(58, 58, 2, 'Pizza Suprema', 3, 169.00, 507.00),
(59, 59, 2, 'Pizza Suprema', 1, 169.00, 169.00),
(60, 60, 2, 'Pizza Suprema', 2, 169.00, 338.00),
(61, 61, 2, 'Pizza Suprema', 1, 169.00, 169.00),
(62, 62, 3, 'Hamburguesa Clásica', 3, 139.00, 417.00),
(63, 63, 5, 'The besto Cola', 1, 60.00, 60.00),
(64, 64, 2, 'Pizza Suprema', 1, 169.00, 169.00),
(65, 65, 3, 'Hamburguesa Clásica', 2, 139.00, 278.00),
(66, 66, 2, 'Pizza Suprema', 1, 169.00, 169.00),
(67, 67, 2, 'Pizza Suprema', 2, 169.00, 338.00),
(68, 68, 1, 'Pizza Pepperoni', 1, 149.00, 149.00),
(69, 69, 1, 'Pizza Pepperoni', 2, 149.00, 298.00),
(70, 70, 1, 'Pizza Pepperoni', 3, 149.00, 447.00),
(71, 71, 2, 'Pizza Suprema', 1, 169.00, 169.00),
(72, 72, 3, 'Hamburguesa Clásica', 1, 139.00, 139.00),
(73, 73, 1, 'Pizza Pepperoni', 3, 149.00, 447.00),
(74, 74, 1, 'Pizza Pepperoni', 2, 149.00, 298.00),
(75, 75, 2, 'Pizza Suprema', 1, 169.00, 169.00),
(76, 76, 1, 'Pizza Pepperoni', 1, 149.00, 149.00),
(77, 77, 2, 'Pizza Suprema', 1, 169.00, 169.00),
(78, 78, 1, 'Pizza Pepperoni', 3, 149.00, 447.00),
(79, 79, 2, 'Pizza Suprema', 2, 169.00, 338.00),
(80, 80, 1, 'Pizza Pepperoni', 3, 149.00, 447.00),
(81, 81, 3, 'Hamburguesa Clásica', 3, 139.00, 417.00),
(82, 82, 2, 'Pizza Suprema', 1, 169.00, 169.00),
(83, 83, 3, 'Hamburguesa Clásica', 3, 139.00, 417.00),
(84, 84, 2, 'Pizza Suprema', 1, 169.00, 169.00),
(85, 85, 5, 'The besto Cola', 1, 60.00, 60.00),
(86, 86, 1, 'Pizza Pepperoni', 2, 149.00, 298.00),
(87, 87, 2, 'Pizza Suprema', 1, 169.00, 169.00),
(88, 88, 1, 'Pizza Pepperoni', 3, 149.00, 447.00),
(89, 89, 1, 'Pizza Pepperoni', 2, 149.00, 298.00),
(90, 90, 3, 'Hamburguesa Clásica', 1, 139.00, 139.00),
(91, 91, 1, 'Pizza Pepperoni', 2, 149.00, 298.00),
(92, 92, 2, 'Pizza Suprema', 1, 169.00, 169.00),
(93, 93, 5, 'The besto Cola', 3, 60.00, 180.00),
(94, 94, 3, 'Hamburguesa Clásica', 2, 139.00, 278.00),
(95, 95, 1, 'Pizza Pepperoni', 1, 149.00, 149.00),
(96, 95, 2, 'Pizza Suprema', 1, 169.00, 169.00),
(97, 95, 5, 'The besto Cola', 4, 60.00, 240.00),
(98, 96, 1, 'Pizza Pepperoni', 1, 149.00, 149.00),
(99, 96, 7, 'Coca-Cola Original 600 ml', 1, 28.00, 28.00),
(100, 97, 1, 'Pizza Pepperoni', 1, 149.00, 149.00),
(101, 97, 7, 'Coca-Cola Original 600 ml', 1, 28.00, 28.00),
(102, 98, 3, 'Hamburguesa Clásica', 1, 139.00, 139.00),
(103, 98, 7, 'Coca-Cola Original 600 ml', 1, 28.00, 28.00),
(104, 99, 1, 'Pizza Pepperoni', 1, 149.00, 149.00),
(105, 99, 7, 'Coca-Cola Original 600 ml', 1, 28.00, 28.00),
(106, 100, 1, 'Pizza Pepperoni', 1, 149.00, 149.00),
(107, 100, 7, 'Coca-Cola Original 600 ml', 1, 28.00, 28.00),
(108, 101, 1, 'Pizza Pepperoni', 1, 149.00, 149.00),
(109, 101, 7, 'Coca-Cola Original 600 ml', 1, 28.00, 28.00),
(110, 102, 1, 'Pizza Pepperoni', 1, 149.00, 149.00),
(111, 103, 1, 'Pizza Pepperoni', 1, 149.00, 149.00),
(112, 104, 2, 'Pizza Suprema', 1, 169.00, 169.00),
(113, 105, 1, 'Pizza Pepperoni', 1, 149.00, 149.00),
(114, 105, 7, 'Coca-Cola Original 600 ml', 1, 28.00, 28.00),
(115, 106, 1, 'Pizza Pepperoni', 1, 149.00, 149.00),
(116, 106, 7, 'Coca-Cola Original 600 ml', 1, 28.00, 28.00),
(117, 107, 1, 'Pizza Pepperoni', 1, 149.00, 149.00),
(118, 107, 5, 'The besto Cola', 1, 25.00, 25.00),
(119, 108, 4, 'Hot Dog Especial', 3, 20.00, 60.00),
(120, 108, 5, 'The besto Cola', 3, 25.00, 75.00),
(121, 109, 1, 'Pizza Pepperoni', 1, 149.00, 149.00),
(122, 109, 3, 'Hamburguesa Clásica', 2, 139.00, 278.00),
(123, 109, 5, 'The besto Cola', 3, 25.00, 75.00),
(124, 110, 4, 'Hot Dog Especial', 3, 20.00, 60.00),
(125, 110, 10, 'Sidral Mundet 600 ml', 3, 28.00, 84.00),
(126, 111, 9, 'Fanta Naranja 600 ml', 3, 27.00, 81.00),
(127, 111, 15, 'Hamburguesa de Pollo', 4, 145.00, 580.00),
(128, 112, 7, 'Coca-Cola Original 600 ml', 1, 28.00, 28.00),
(129, 112, 8, 'Coca-Cola Sin Azúcar 600 ml', 1, 28.00, 28.00),
(130, 112, 9, 'Fanta Naranja 600 ml', 1, 27.00, 27.00),
(131, 112, 26, 'Sándwich de Pollo', 3, 115.00, 345.00),
(132, 113, 5, 'The besto Cola', 1, 25.00, 25.00),
(133, 113, 7, 'Coca-Cola Original 600 ml', 1, 28.00, 28.00),
(134, 113, 13, 'Ensalada Mediterránea', 2, 119.00, 238.00),
(135, 114, 16, 'Hamburguesa Doble Queso', 1, 169.00, 169.00),
(136, 115, 19, 'Pizza BBQ Pollo', 1, 185.00, 185.00),
(137, 116, 8, 'Coca-Cola Sin Azúcar 600 ml', 1, 28.00, 28.00),
(138, 116, 9, 'Fanta Naranja 600 ml', 1, 27.00, 27.00),
(139, 116, 10, 'Sidral Mundet 600 ml', 1, 28.00, 28.00),
(140, 116, 18, 'Hot Dog con Tocino', 3, 89.00, 267.00),
(141, 117, 21, 'Pizza Hawaiana', 1, 159.00, 159.00),
(142, 118, 4, 'Hot Dog Especial', 1, 20.00, 20.00),
(143, 119, 26, 'Sándwich de Pollo', 1, 115.00, 115.00),
(144, 120, 5, 'The besto Cola', 1, 25.00, 25.00),
(145, 121, 3, 'Hamburguesa Clásica', 1, 139.00, 139.00),
(146, 122, 9, 'Fanta Naranja 600 ml', 1, 27.00, 27.00),
(147, 123, 4, 'Hot Dog Especial', 1, 20.00, 20.00),
(148, 123, 7, 'Coca-Cola Original 600 ml', 1, 28.00, 28.00),
(149, 124, 1, 'Pizza Pepperoni', 1, 149.00, 149.00),
(150, 125, 4, 'Hot Dog Especial', 1, 20.00, 20.00),
(151, 125, 5, 'The besto Cola', 1, 25.00, 25.00),
(152, 126, 13, 'Ensalada Mediterránea', 1, 119.00, 119.00),
(153, 127, 3, 'Hamburguesa Clásica', 1, 139.00, 139.00),
(154, 128, 1, 'Pizza Pepperoni', 17, 149.00, 2533.00),
(155, 128, 3, 'Hamburguesa Clásica', 14, 139.00, 1946.00),
(156, 129, 27, 'Pizza Cardiel', 4, 400.00, 1600.00),
(157, 130, 1, 'Pizza Pepperoni', 1, 149.00, 149.00),
(158, 130, 3, 'Hamburguesa Clásica', 1, 139.00, 139.00),
(159, 131, 1, 'Pizza Pepperoni', 5, 149.00, 745.00),
(160, 131, 3, 'Hamburguesa Clásica', 4, 139.00, 556.00),
(161, 131, 4, 'Hot Dog Especial', 5, 20.00, 100.00),
(162, 131, 5, 'The besto Cola', 5, 25.00, 125.00),
(163, 132, 12, 'Ensalada César', 5, 129.00, 645.00),
(164, 133, 1, 'Pizza Pepperoni (Mediana)', 5, 149.00, 745.00),
(165, 133, 2, 'Pizza Suprema (Mediana)', 5, 169.00, 845.00),
(166, 133, 5, 'The besto Cola', 5, 25.00, 125.00),
(167, 133, 7, 'Coca-Cola Original 600 ml', 5, 28.00, 140.00),
(168, 134, 1, 'Pizza Pepperoni (Mediana)', 1, 149.00, 149.00),
(169, 135, 1, 'Pizza Pepperoni (Mediana)', 5, 149.00, 745.00);

INSERT INTO `pedido_historial` (`id_historial`, `id_pedido`, `estado_anterior`, `estado_nuevo`, `fecha`) VALUES
(1, 1, NULL, 'pendiente', '2026-11-20 21:42:43'),
(2, 1, 'pendiente', 'aceptado', '2026-11-20 21:48:35'),
(3, 1, 'aceptado', 'en_preparacion', '2026-11-20 21:48:59'),
(4, 1, 'en_preparacion', 'listo', '2026-11-20 21:49:06'),
(5, 1, 'listo', 'entregado', '2026-11-20 21:49:09'),
(6, 2, NULL, 'pendiente', '2026-11-20 21:56:00'),
(7, 2, 'pendiente', 'aceptado', '2026-11-20 21:56:14'),
(8, 2, 'aceptado', 'en_preparacion', '2026-11-20 21:56:30'),
(9, 2, 'en_preparacion', 'listo', '2026-11-20 21:57:13'),
(10, 2, 'listo', 'entregado', '2026-11-20 22:01:30'),
(11, 3, NULL, 'pendiente', '2026-11-20 22:35:15'),
(12, 3, 'pendiente', 'aceptado', '2026-11-20 22:35:36'),
(13, 3, 'aceptado', 'en_preparacion', '2026-11-20 22:35:44'),
(14, 3, 'en_preparacion', 'listo', '2026-11-20 22:35:52'),
(15, 3, 'listo', 'entregado', '2026-11-20 23:49:06'),
(16, 4, NULL, 'pendiente', '2026-11-20 23:53:35'),
(17, 4, 'pendiente', 'aceptado', '2026-11-20 23:53:50'),
(18, 4, 'aceptado', 'en_preparacion', '2026-11-20 23:53:54'),
(19, 5, NULL, 'pendiente', '2026-09-08 13:26:00'),
(20, 6, NULL, 'pendiente', '2026-09-18 18:49:00'),
(21, 7, NULL, 'pendiente', '2026-09-16 17:53:00'),
(22, 8, NULL, 'pendiente', '2026-09-23 15:29:00'),
(23, 9, NULL, 'pendiente', '2026-09-22 20:17:00'),
(24, 10, NULL, 'pendiente', '2026-09-08 12:10:00'),
(25, 11, NULL, 'pendiente', '2026-09-03 16:59:00'),
(26, 12, NULL, 'pendiente', '2026-09-02 11:12:00'),
(27, 13, NULL, 'pendiente', '2026-09-01 11:29:00'),
(28, 14, NULL, 'pendiente', '2026-09-27 13:42:00'),
(29, 15, NULL, 'pendiente', '2026-09-04 13:42:00'),
(30, 16, NULL, 'pendiente', '2026-09-23 21:40:00'),
(31, 17, NULL, 'pendiente', '2026-09-05 11:38:00'),
(32, 18, NULL, 'pendiente', '2026-09-07 13:49:00'),
(33, 19, NULL, 'pendiente', '2026-09-03 15:41:00'),
(34, 20, NULL, 'pendiente', '2026-09-06 18:20:00'),
(35, 21, NULL, 'pendiente', '2026-09-03 11:40:00'),
(36, 22, NULL, 'pendiente', '2026-09-27 20:32:00'),
(37, 23, NULL, 'pendiente', '2026-09-27 17:23:00'),
(38, 24, NULL, 'pendiente', '2026-09-11 19:29:00'),
(39, 25, NULL, 'pendiente', '2026-09-09 17:31:00'),
(40, 26, NULL, 'pendiente', '2026-09-11 11:12:00'),
(41, 27, NULL, 'pendiente', '2026-09-02 13:54:00'),
(42, 28, NULL, 'pendiente', '2026-09-02 20:37:00'),
(43, 29, NULL, 'pendiente', '2026-09-25 18:19:00'),
(44, 30, NULL, 'pendiente', '2026-09-26 12:26:00'),
(45, 31, NULL, 'pendiente', '2026-09-15 16:56:00'),
(46, 32, NULL, 'pendiente', '2026-09-02 21:34:00'),
(47, 33, NULL, 'pendiente', '2026-09-12 12:43:00'),
(48, 34, NULL, 'pendiente', '2026-09-21 17:00:00'),
(49, 35, NULL, 'pendiente', '2026-10-17 21:30:00'),
(50, 36, NULL, 'pendiente', '2026-10-07 16:45:00'),
(51, 37, NULL, 'pendiente', '2026-10-05 21:17:00'),
(52, 38, NULL, 'pendiente', '2026-10-22 13:30:00'),
(53, 39, NULL, 'pendiente', '2026-10-18 18:28:00'),
(54, 40, NULL, 'pendiente', '2026-10-08 20:06:00'),
(55, 41, NULL, 'pendiente', '2026-10-13 15:42:00'),
(56, 42, NULL, 'pendiente', '2026-10-12 14:53:00'),
(57, 43, NULL, 'pendiente', '2026-10-01 19:38:00'),
(58, 44, NULL, 'pendiente', '2026-10-03 21:46:00'),
(59, 45, NULL, 'pendiente', '2026-10-09 21:59:00'),
(60, 46, NULL, 'pendiente', '2026-10-15 17:02:00'),
(61, 47, NULL, 'pendiente', '2026-10-20 18:14:00'),
(62, 48, NULL, 'pendiente', '2026-10-21 16:54:00'),
(63, 49, NULL, 'pendiente', '2026-10-02 14:40:00'),
(64, 50, NULL, 'pendiente', '2026-10-08 21:56:00'),
(65, 51, NULL, 'pendiente', '2026-10-13 19:16:00'),
(66, 52, NULL, 'pendiente', '2026-10-25 20:56:00'),
(67, 53, NULL, 'pendiente', '2026-10-20 17:46:00'),
(68, 54, NULL, 'pendiente', '2026-10-14 16:59:00'),
(69, 55, NULL, 'pendiente', '2026-10-12 17:27:00'),
(70, 56, NULL, 'pendiente', '2026-10-18 17:50:00'),
(71, 57, NULL, 'pendiente', '2026-10-15 21:33:00'),
(72, 58, NULL, 'pendiente', '2026-10-17 11:02:00'),
(73, 59, NULL, 'pendiente', '2026-10-07 20:43:00'),
(74, 60, NULL, 'pendiente', '2026-10-15 16:52:00'),
(75, 61, NULL, 'pendiente', '2026-10-21 17:15:00'),
(76, 62, NULL, 'pendiente', '2026-10-12 16:47:00'),
(77, 63, NULL, 'pendiente', '2026-10-07 13:57:00'),
(78, 64, NULL, 'pendiente', '2026-10-15 19:11:00'),
(79, 65, NULL, 'pendiente', '2026-11-16 13:00:00'),
(80, 66, NULL, 'pendiente', '2026-11-16 11:42:00'),
(81, 67, NULL, 'pendiente', '2026-11-14 19:43:00'),
(82, 68, NULL, 'pendiente', '2026-11-04 13:47:00'),
(83, 69, NULL, 'pendiente', '2026-11-11 12:40:00'),
(84, 70, NULL, 'pendiente', '2026-11-18 17:56:00'),
(85, 71, NULL, 'pendiente', '2026-11-15 15:50:00'),
(86, 72, NULL, 'pendiente', '2026-11-11 13:11:00'),
(87, 73, NULL, 'pendiente', '2026-11-02 19:45:00'),
(88, 74, NULL, 'pendiente', '2026-11-15 12:31:00'),
(89, 75, NULL, 'pendiente', '2026-11-09 20:41:00'),
(90, 76, NULL, 'pendiente', '2026-11-08 17:48:00'),
(91, 77, NULL, 'pendiente', '2026-11-04 19:07:00'),
(92, 78, NULL, 'pendiente', '2026-11-10 13:12:00'),
(93, 79, NULL, 'pendiente', '2026-11-16 16:57:00'),
(94, 80, NULL, 'pendiente', '2026-11-15 13:24:00'),
(95, 81, NULL, 'pendiente', '2026-11-12 20:16:00'),
(96, 82, NULL, 'pendiente', '2026-11-02 16:05:00'),
(97, 83, NULL, 'pendiente', '2026-11-09 19:58:00'),
(98, 84, NULL, 'pendiente', '2026-11-09 13:12:00'),
(99, 85, NULL, 'pendiente', '2026-11-14 16:04:00'),
(100, 86, NULL, 'pendiente', '2026-11-10 20:44:00'),
(101, 87, NULL, 'pendiente', '2026-11-13 12:12:00'),
(102, 88, NULL, 'pendiente', '2026-11-02 11:27:00'),
(103, 89, NULL, 'pendiente', '2026-11-16 20:16:00'),
(104, 90, NULL, 'pendiente', '2026-11-07 12:32:00'),
(105, 91, NULL, 'pendiente', '2026-11-15 15:18:00'),
(106, 92, NULL, 'pendiente', '2026-11-11 13:54:00'),
(107, 93, NULL, 'pendiente', '2026-11-18 20:07:00'),
(108, 94, NULL, 'pendiente', '2026-11-06 15:07:00'),
(146, 5, 'pendiente', 'aceptado', '2026-09-08 13:28:00'),
(147, 6, 'pendiente', 'aceptado', '2026-09-18 18:51:00'),
(148, 7, 'pendiente', 'aceptado', '2026-09-16 17:55:00'),
(149, 8, 'pendiente', 'aceptado', '2026-09-23 15:31:00'),
(150, 9, 'pendiente', 'aceptado', '2026-09-22 20:19:00'),
(151, 10, 'pendiente', 'aceptado', '2026-09-08 12:12:00'),
(152, 11, 'pendiente', 'aceptado', '2026-09-03 17:01:00'),
(153, 12, 'pendiente', 'aceptado', '2026-09-02 11:14:00'),
(154, 13, 'pendiente', 'aceptado', '2026-09-01 11:31:00'),
(155, 14, 'pendiente', 'aceptado', '2026-09-27 13:44:00'),
(156, 15, 'pendiente', 'aceptado', '2026-09-04 13:44:00'),
(157, 16, 'pendiente', 'aceptado', '2026-09-23 21:42:00'),
(158, 17, 'pendiente', 'aceptado', '2026-09-05 11:40:00'),
(159, 18, 'pendiente', 'aceptado', '2026-09-07 13:51:00'),
(160, 19, 'pendiente', 'aceptado', '2026-09-03 15:43:00'),
(161, 20, 'pendiente', 'aceptado', '2026-09-06 18:22:00'),
(162, 21, 'pendiente', 'aceptado', '2026-09-03 11:42:00'),
(163, 22, 'pendiente', 'aceptado', '2026-09-27 20:34:00'),
(164, 23, 'pendiente', 'aceptado', '2026-09-27 17:25:00'),
(165, 24, 'pendiente', 'aceptado', '2026-09-11 19:31:00'),
(166, 25, 'pendiente', 'aceptado', '2026-09-09 17:33:00'),
(167, 26, 'pendiente', 'aceptado', '2026-09-11 11:14:00'),
(168, 27, 'pendiente', 'aceptado', '2026-09-02 13:56:00'),
(169, 28, 'pendiente', 'aceptado', '2026-09-02 20:39:00'),
(170, 29, 'pendiente', 'aceptado', '2026-09-25 18:21:00'),
(171, 30, 'pendiente', 'aceptado', '2026-09-26 12:28:00'),
(172, 31, 'pendiente', 'aceptado', '2026-09-15 16:58:00'),
(173, 32, 'pendiente', 'aceptado', '2026-09-02 21:36:00'),
(174, 33, 'pendiente', 'aceptado', '2026-09-12 12:45:00'),
(175, 34, 'pendiente', 'aceptado', '2026-09-21 17:02:00'),
(176, 35, 'pendiente', 'aceptado', '2026-10-17 21:32:00'),
(177, 36, 'pendiente', 'aceptado', '2026-10-07 16:47:00'),
(178, 37, 'pendiente', 'aceptado', '2026-10-05 21:19:00'),
(179, 38, 'pendiente', 'aceptado', '2026-10-22 13:32:00'),
(180, 39, 'pendiente', 'aceptado', '2026-10-18 18:30:00'),
(181, 40, 'pendiente', 'aceptado', '2026-10-08 20:08:00'),
(182, 41, 'pendiente', 'aceptado', '2026-10-13 15:44:00'),
(183, 42, 'pendiente', 'aceptado', '2026-10-12 14:55:00'),
(184, 43, 'pendiente', 'aceptado', '2026-10-01 19:40:00'),
(185, 44, 'pendiente', 'aceptado', '2026-10-03 21:48:00'),
(186, 45, 'pendiente', 'aceptado', '2026-10-09 22:01:00'),
(187, 46, 'pendiente', 'aceptado', '2026-10-15 17:04:00'),
(188, 47, 'pendiente', 'aceptado', '2026-10-20 18:16:00'),
(189, 48, 'pendiente', 'aceptado', '2026-10-21 16:56:00'),
(190, 49, 'pendiente', 'aceptado', '2026-10-02 14:42:00'),
(191, 50, 'pendiente', 'aceptado', '2026-10-08 21:58:00'),
(192, 51, 'pendiente', 'aceptado', '2026-10-13 19:18:00'),
(193, 52, 'pendiente', 'aceptado', '2026-10-25 20:58:00'),
(194, 53, 'pendiente', 'aceptado', '2026-10-20 17:48:00'),
(195, 54, 'pendiente', 'aceptado', '2026-10-14 17:01:00'),
(196, 55, 'pendiente', 'aceptado', '2026-10-12 17:29:00'),
(197, 56, 'pendiente', 'aceptado', '2026-10-18 17:52:00'),
(198, 57, 'pendiente', 'aceptado', '2026-10-15 21:35:00'),
(199, 58, 'pendiente', 'aceptado', '2026-10-17 11:04:00'),
(200, 59, 'pendiente', 'aceptado', '2026-10-07 20:45:00'),
(201, 60, 'pendiente', 'aceptado', '2026-10-15 16:54:00'),
(202, 61, 'pendiente', 'aceptado', '2026-10-21 17:17:00'),
(203, 62, 'pendiente', 'aceptado', '2026-10-12 16:49:00'),
(204, 63, 'pendiente', 'aceptado', '2026-10-07 13:59:00'),
(205, 64, 'pendiente', 'aceptado', '2026-10-15 19:13:00'),
(206, 65, 'pendiente', 'aceptado', '2026-11-16 13:02:00'),
(207, 66, 'pendiente', 'aceptado', '2026-11-16 11:44:00'),
(208, 67, 'pendiente', 'aceptado', '2026-11-14 19:45:00'),
(209, 68, 'pendiente', 'aceptado', '2026-11-04 13:49:00'),
(210, 69, 'pendiente', 'aceptado', '2026-11-11 12:42:00'),
(211, 70, 'pendiente', 'aceptado', '2026-11-18 17:58:00'),
(212, 71, 'pendiente', 'aceptado', '2026-11-15 15:52:00'),
(213, 72, 'pendiente', 'aceptado', '2026-11-11 13:13:00'),
(214, 73, 'pendiente', 'aceptado', '2026-11-02 19:47:00'),
(215, 74, 'pendiente', 'aceptado', '2026-11-15 12:33:00'),
(216, 75, 'pendiente', 'aceptado', '2026-11-09 20:43:00'),
(217, 76, 'pendiente', 'aceptado', '2026-11-08 17:50:00'),
(218, 77, 'pendiente', 'aceptado', '2026-11-04 19:09:00'),
(219, 78, 'pendiente', 'aceptado', '2026-11-10 13:14:00'),
(220, 79, 'pendiente', 'aceptado', '2026-11-16 16:59:00'),
(221, 80, 'pendiente', 'aceptado', '2026-11-15 13:26:00'),
(222, 81, 'pendiente', 'aceptado', '2026-11-12 20:18:00'),
(223, 82, 'pendiente', 'aceptado', '2026-11-02 16:07:00'),
(224, 83, 'pendiente', 'aceptado', '2026-11-09 20:00:00'),
(225, 84, 'pendiente', 'aceptado', '2026-11-09 13:14:00'),
(226, 85, 'pendiente', 'aceptado', '2026-11-14 16:06:00'),
(227, 86, 'pendiente', 'aceptado', '2026-11-10 20:46:00'),
(228, 87, 'pendiente', 'aceptado', '2026-11-13 12:14:00'),
(229, 88, 'pendiente', 'aceptado', '2026-11-02 11:29:00'),
(230, 89, 'pendiente', 'aceptado', '2026-11-16 20:18:00'),
(231, 90, 'pendiente', 'aceptado', '2026-11-07 12:34:00'),
(232, 91, 'pendiente', 'aceptado', '2026-11-15 15:20:00'),
(233, 92, 'pendiente', 'aceptado', '2026-11-11 13:56:00'),
(234, 93, 'pendiente', 'aceptado', '2026-11-18 20:09:00'),
(235, 94, 'pendiente', 'aceptado', '2026-11-06 15:09:00'),
(273, 5, 'aceptado', 'en_preparacion', '2026-09-08 13:30:00'),
(274, 6, 'aceptado', 'en_preparacion', '2026-09-18 18:53:00'),
(275, 7, 'aceptado', 'en_preparacion', '2026-09-16 17:57:00'),
(276, 8, 'aceptado', 'en_preparacion', '2026-09-23 15:33:00'),
(277, 9, 'aceptado', 'en_preparacion', '2026-09-22 20:21:00'),
(278, 10, 'aceptado', 'en_preparacion', '2026-09-08 12:14:00'),
(279, 11, 'aceptado', 'en_preparacion', '2026-09-03 17:03:00'),
(280, 12, 'aceptado', 'en_preparacion', '2026-09-02 11:16:00'),
(281, 13, 'aceptado', 'en_preparacion', '2026-09-01 11:33:00'),
(282, 14, 'aceptado', 'en_preparacion', '2026-09-27 13:46:00'),
(283, 15, 'aceptado', 'en_preparacion', '2026-09-04 13:46:00'),
(284, 16, 'aceptado', 'en_preparacion', '2026-09-23 21:44:00'),
(285, 17, 'aceptado', 'en_preparacion', '2026-09-05 11:42:00'),
(286, 18, 'aceptado', 'en_preparacion', '2026-09-07 13:53:00'),
(287, 19, 'aceptado', 'en_preparacion', '2026-09-03 15:45:00'),
(288, 20, 'aceptado', 'en_preparacion', '2026-09-06 18:24:00'),
(289, 21, 'aceptado', 'en_preparacion', '2026-09-03 11:44:00'),
(290, 22, 'aceptado', 'en_preparacion', '2026-09-27 20:36:00'),
(291, 23, 'aceptado', 'en_preparacion', '2026-09-27 17:27:00'),
(292, 24, 'aceptado', 'en_preparacion', '2026-09-11 19:33:00'),
(293, 25, 'aceptado', 'en_preparacion', '2026-09-09 17:35:00'),
(294, 26, 'aceptado', 'en_preparacion', '2026-09-11 11:16:00'),
(295, 27, 'aceptado', 'en_preparacion', '2026-09-02 13:58:00'),
(296, 28, 'aceptado', 'en_preparacion', '2026-09-02 20:41:00'),
(297, 29, 'aceptado', 'en_preparacion', '2026-09-25 18:23:00'),
(298, 30, 'aceptado', 'en_preparacion', '2026-09-26 12:30:00'),
(299, 31, 'aceptado', 'en_preparacion', '2026-09-15 17:00:00'),
(300, 32, 'aceptado', 'en_preparacion', '2026-09-02 21:38:00'),
(301, 33, 'aceptado', 'en_preparacion', '2026-09-12 12:47:00'),
(302, 34, 'aceptado', 'en_preparacion', '2026-09-21 17:04:00'),
(303, 35, 'aceptado', 'en_preparacion', '2026-10-17 21:34:00'),
(304, 36, 'aceptado', 'en_preparacion', '2026-10-07 16:49:00'),
(305, 37, 'aceptado', 'en_preparacion', '2026-10-05 21:21:00'),
(306, 38, 'aceptado', 'en_preparacion', '2026-10-22 13:34:00'),
(307, 39, 'aceptado', 'en_preparacion', '2026-10-18 18:32:00'),
(308, 40, 'aceptado', 'en_preparacion', '2026-10-08 20:10:00'),
(309, 41, 'aceptado', 'en_preparacion', '2026-10-13 15:46:00'),
(310, 42, 'aceptado', 'en_preparacion', '2026-10-12 14:57:00'),
(311, 43, 'aceptado', 'en_preparacion', '2026-10-01 19:42:00'),
(312, 44, 'aceptado', 'en_preparacion', '2026-10-03 21:50:00'),
(313, 45, 'aceptado', 'en_preparacion', '2026-10-09 22:03:00'),
(314, 46, 'aceptado', 'en_preparacion', '2026-10-15 17:06:00'),
(315, 47, 'aceptado', 'en_preparacion', '2026-10-20 18:18:00'),
(316, 48, 'aceptado', 'en_preparacion', '2026-10-21 16:58:00'),
(317, 49, 'aceptado', 'en_preparacion', '2026-10-02 14:44:00'),
(318, 50, 'aceptado', 'en_preparacion', '2026-10-08 22:00:00'),
(319, 51, 'aceptado', 'en_preparacion', '2026-10-13 19:20:00'),
(320, 52, 'aceptado', 'en_preparacion', '2026-10-25 21:00:00'),
(321, 53, 'aceptado', 'en_preparacion', '2026-10-20 17:50:00'),
(322, 54, 'aceptado', 'en_preparacion', '2026-10-14 17:03:00'),
(323, 55, 'aceptado', 'en_preparacion', '2026-10-12 17:31:00'),
(324, 56, 'aceptado', 'en_preparacion', '2026-10-18 17:54:00'),
(325, 57, 'aceptado', 'en_preparacion', '2026-10-15 21:37:00'),
(326, 58, 'aceptado', 'en_preparacion', '2026-10-17 11:06:00'),
(327, 59, 'aceptado', 'en_preparacion', '2026-10-07 20:47:00'),
(328, 60, 'aceptado', 'en_preparacion', '2026-10-15 16:56:00'),
(329, 61, 'aceptado', 'en_preparacion', '2026-10-21 17:19:00'),
(330, 62, 'aceptado', 'en_preparacion', '2026-10-12 16:51:00'),
(331, 63, 'aceptado', 'en_preparacion', '2026-10-07 14:01:00'),
(332, 64, 'aceptado', 'en_preparacion', '2026-10-15 19:15:00'),
(333, 65, 'aceptado', 'en_preparacion', '2026-11-16 13:04:00'),
(334, 66, 'aceptado', 'en_preparacion', '2026-11-16 11:46:00'),
(335, 67, 'aceptado', 'en_preparacion', '2026-11-14 19:47:00'),
(336, 68, 'aceptado', 'en_preparacion', '2026-11-04 13:51:00'),
(337, 69, 'aceptado', 'en_preparacion', '2026-11-11 12:44:00'),
(338, 70, 'aceptado', 'en_preparacion', '2026-11-18 18:00:00'),
(339, 71, 'aceptado', 'en_preparacion', '2026-11-15 15:54:00'),
(340, 72, 'aceptado', 'en_preparacion', '2026-11-11 13:15:00'),
(341, 73, 'aceptado', 'en_preparacion', '2026-11-02 19:49:00'),
(342, 74, 'aceptado', 'en_preparacion', '2026-11-15 12:35:00'),
(343, 75, 'aceptado', 'en_preparacion', '2026-11-09 20:45:00'),
(344, 76, 'aceptado', 'en_preparacion', '2026-11-08 17:52:00'),
(345, 77, 'aceptado', 'en_preparacion', '2026-11-04 19:11:00'),
(346, 78, 'aceptado', 'en_preparacion', '2026-11-10 13:16:00'),
(347, 79, 'aceptado', 'en_preparacion', '2026-11-16 17:01:00'),
(348, 80, 'aceptado', 'en_preparacion', '2026-11-15 13:28:00'),
(349, 81, 'aceptado', 'en_preparacion', '2026-11-12 20:20:00'),
(350, 82, 'aceptado', 'en_preparacion', '2026-11-02 16:09:00'),
(351, 83, 'aceptado', 'en_preparacion', '2026-11-09 20:02:00'),
(352, 84, 'aceptado', 'en_preparacion', '2026-11-09 13:16:00'),
(353, 85, 'aceptado', 'en_preparacion', '2026-11-14 16:08:00'),
(354, 86, 'aceptado', 'en_preparacion', '2026-11-10 20:48:00'),
(355, 87, 'aceptado', 'en_preparacion', '2026-11-13 12:16:00'),
(356, 88, 'aceptado', 'en_preparacion', '2026-11-02 11:31:00'),
(357, 89, 'aceptado', 'en_preparacion', '2026-11-16 20:20:00'),
(358, 90, 'aceptado', 'en_preparacion', '2026-11-07 12:36:00'),
(359, 91, 'aceptado', 'en_preparacion', '2026-11-15 15:22:00'),
(360, 92, 'aceptado', 'en_preparacion', '2026-11-11 13:58:00'),
(361, 93, 'aceptado', 'en_preparacion', '2026-11-18 20:11:00'),
(362, 94, 'aceptado', 'en_preparacion', '2026-11-06 15:11:00'),
(400, 5, 'en_preparacion', 'listo', '2026-09-08 13:43:00'),
(401, 6, 'en_preparacion', 'listo', '2026-09-18 19:06:00'),
(402, 7, 'en_preparacion', 'listo', '2026-09-16 18:10:00'),
(403, 8, 'en_preparacion', 'listo', '2026-09-23 15:46:00'),
(404, 9, 'en_preparacion', 'listo', '2026-09-22 20:34:00'),
(405, 10, 'en_preparacion', 'listo', '2026-09-08 12:27:00'),
(406, 11, 'en_preparacion', 'listo', '2026-09-03 17:16:00'),
(407, 12, 'en_preparacion', 'listo', '2026-09-02 11:29:00'),
(408, 13, 'en_preparacion', 'listo', '2026-09-01 11:46:00'),
(409, 14, 'en_preparacion', 'listo', '2026-09-27 13:59:00'),
(410, 15, 'en_preparacion', 'listo', '2026-09-04 13:59:00'),
(411, 16, 'en_preparacion', 'listo', '2026-09-23 21:57:00'),
(412, 17, 'en_preparacion', 'listo', '2026-09-05 11:55:00'),
(413, 18, 'en_preparacion', 'listo', '2026-09-07 14:06:00'),
(414, 19, 'en_preparacion', 'listo', '2026-09-03 15:58:00'),
(415, 20, 'en_preparacion', 'listo', '2026-09-06 18:37:00'),
(416, 21, 'en_preparacion', 'listo', '2026-09-03 11:57:00'),
(417, 22, 'en_preparacion', 'listo', '2026-09-27 20:49:00'),
(418, 23, 'en_preparacion', 'listo', '2026-09-27 17:40:00'),
(419, 24, 'en_preparacion', 'listo', '2026-09-11 19:46:00'),
(420, 25, 'en_preparacion', 'listo', '2026-09-09 17:48:00'),
(421, 26, 'en_preparacion', 'listo', '2026-09-11 11:29:00'),
(422, 27, 'en_preparacion', 'listo', '2026-09-02 14:11:00'),
(423, 28, 'en_preparacion', 'listo', '2026-09-02 20:54:00'),
(424, 29, 'en_preparacion', 'listo', '2026-09-25 18:36:00'),
(425, 30, 'en_preparacion', 'listo', '2026-09-26 12:43:00'),
(426, 31, 'en_preparacion', 'listo', '2026-09-15 17:13:00'),
(427, 32, 'en_preparacion', 'listo', '2026-09-02 21:51:00'),
(428, 33, 'en_preparacion', 'listo', '2026-09-12 13:00:00'),
(429, 34, 'en_preparacion', 'listo', '2026-09-21 17:17:00'),
(430, 35, 'en_preparacion', 'listo', '2026-10-17 21:47:00'),
(431, 36, 'en_preparacion', 'listo', '2026-10-07 17:02:00'),
(432, 37, 'en_preparacion', 'listo', '2026-10-05 21:34:00'),
(433, 38, 'en_preparacion', 'listo', '2026-10-22 13:47:00'),
(434, 39, 'en_preparacion', 'listo', '2026-10-18 18:45:00'),
(435, 40, 'en_preparacion', 'listo', '2026-10-08 20:23:00'),
(436, 41, 'en_preparacion', 'listo', '2026-10-13 15:59:00'),
(437, 42, 'en_preparacion', 'listo', '2026-10-12 15:10:00'),
(438, 43, 'en_preparacion', 'listo', '2026-10-01 19:55:00'),
(439, 44, 'en_preparacion', 'listo', '2026-10-03 22:03:00'),
(440, 45, 'en_preparacion', 'listo', '2026-10-09 22:16:00'),
(441, 46, 'en_preparacion', 'listo', '2026-10-15 17:19:00'),
(442, 47, 'en_preparacion', 'listo', '2026-10-20 18:31:00'),
(443, 48, 'en_preparacion', 'listo', '2026-10-21 17:11:00'),
(444, 49, 'en_preparacion', 'listo', '2026-10-02 14:57:00'),
(445, 50, 'en_preparacion', 'listo', '2026-10-08 22:13:00'),
(446, 51, 'en_preparacion', 'listo', '2026-10-13 19:33:00'),
(447, 52, 'en_preparacion', 'listo', '2026-10-25 21:13:00'),
(448, 53, 'en_preparacion', 'listo', '2026-10-20 18:03:00'),
(449, 54, 'en_preparacion', 'listo', '2026-10-14 17:16:00'),
(450, 55, 'en_preparacion', 'listo', '2026-10-12 17:44:00'),
(451, 56, 'en_preparacion', 'listo', '2026-10-18 18:07:00'),
(452, 57, 'en_preparacion', 'listo', '2026-10-15 21:50:00'),
(453, 58, 'en_preparacion', 'listo', '2026-10-17 11:19:00'),
(454, 59, 'en_preparacion', 'listo', '2026-10-07 21:00:00'),
(455, 60, 'en_preparacion', 'listo', '2026-10-15 17:09:00'),
(456, 61, 'en_preparacion', 'listo', '2026-10-21 17:32:00'),
(457, 62, 'en_preparacion', 'listo', '2026-10-12 17:04:00'),
(458, 63, 'en_preparacion', 'listo', '2026-10-07 14:14:00'),
(459, 64, 'en_preparacion', 'listo', '2026-10-15 19:28:00'),
(460, 65, 'en_preparacion', 'listo', '2026-11-16 13:17:00'),
(461, 66, 'en_preparacion', 'listo', '2026-11-16 11:59:00'),
(462, 67, 'en_preparacion', 'listo', '2026-11-14 20:00:00'),
(463, 68, 'en_preparacion', 'listo', '2026-11-04 14:04:00'),
(464, 69, 'en_preparacion', 'listo', '2026-11-11 12:57:00'),
(465, 70, 'en_preparacion', 'listo', '2026-11-18 18:13:00'),
(466, 71, 'en_preparacion', 'listo', '2026-11-15 16:07:00'),
(467, 72, 'en_preparacion', 'listo', '2026-11-11 13:28:00'),
(468, 73, 'en_preparacion', 'listo', '2026-11-02 20:02:00'),
(469, 74, 'en_preparacion', 'listo', '2026-11-15 12:48:00'),
(470, 75, 'en_preparacion', 'listo', '2026-11-09 20:58:00'),
(471, 76, 'en_preparacion', 'listo', '2026-11-08 18:05:00'),
(472, 77, 'en_preparacion', 'listo', '2026-11-04 19:24:00'),
(473, 78, 'en_preparacion', 'listo', '2026-11-10 13:29:00'),
(474, 79, 'en_preparacion', 'listo', '2026-11-16 17:14:00'),
(475, 80, 'en_preparacion', 'listo', '2026-11-15 13:41:00'),
(476, 81, 'en_preparacion', 'listo', '2026-11-12 20:33:00'),
(477, 82, 'en_preparacion', 'listo', '2026-11-02 16:22:00'),
(478, 83, 'en_preparacion', 'listo', '2026-11-09 20:15:00'),
(479, 84, 'en_preparacion', 'listo', '2026-11-09 13:29:00'),
(480, 85, 'en_preparacion', 'listo', '2026-11-14 16:21:00'),
(481, 86, 'en_preparacion', 'listo', '2026-11-10 21:01:00'),
(482, 87, 'en_preparacion', 'listo', '2026-11-13 12:29:00'),
(483, 88, 'en_preparacion', 'listo', '2026-11-02 11:44:00'),
(484, 89, 'en_preparacion', 'listo', '2026-11-16 20:33:00'),
(485, 90, 'en_preparacion', 'listo', '2026-11-07 12:49:00'),
(486, 91, 'en_preparacion', 'listo', '2026-11-15 15:35:00'),
(487, 92, 'en_preparacion', 'listo', '2026-11-11 14:11:00'),
(488, 93, 'en_preparacion', 'listo', '2026-11-18 20:24:00'),
(489, 94, 'en_preparacion', 'listo', '2026-11-06 15:24:00'),
(527, 5, 'listo', 'entregado', '2026-09-08 13:51:00'),
(528, 6, 'listo', 'entregado', '2026-09-18 19:14:00'),
(529, 7, 'listo', 'entregado', '2026-09-16 18:18:00'),
(530, 8, 'listo', 'entregado', '2026-09-23 15:54:00'),
(531, 9, 'listo', 'entregado', '2026-09-22 20:42:00'),
(532, 10, 'listo', 'entregado', '2026-09-08 12:35:00'),
(533, 11, 'listo', 'entregado', '2026-09-03 17:24:00'),
(534, 12, 'listo', 'entregado', '2026-09-02 11:37:00'),
(535, 13, 'listo', 'entregado', '2026-09-01 11:54:00'),
(536, 14, 'listo', 'entregado', '2026-09-27 14:07:00'),
(537, 15, 'listo', 'entregado', '2026-09-04 14:07:00'),
(538, 16, 'listo', 'entregado', '2026-09-23 22:05:00'),
(539, 17, 'listo', 'entregado', '2026-09-05 12:03:00'),
(540, 18, 'listo', 'entregado', '2026-09-07 14:14:00'),
(541, 19, 'listo', 'entregado', '2026-09-03 16:06:00'),
(542, 20, 'listo', 'entregado', '2026-09-06 18:45:00'),
(543, 21, 'listo', 'entregado', '2026-09-03 12:05:00'),
(544, 22, 'listo', 'entregado', '2026-09-27 20:57:00'),
(545, 23, 'listo', 'entregado', '2026-09-27 17:48:00'),
(546, 24, 'listo', 'entregado', '2026-09-11 19:54:00'),
(547, 25, 'listo', 'entregado', '2026-09-09 17:56:00'),
(548, 26, 'listo', 'entregado', '2026-09-11 11:37:00'),
(549, 27, 'listo', 'entregado', '2026-09-02 14:19:00'),
(550, 28, 'listo', 'entregado', '2026-09-02 21:02:00'),
(551, 29, 'listo', 'entregado', '2026-09-25 18:44:00'),
(552, 30, 'listo', 'entregado', '2026-09-26 12:51:00'),
(553, 31, 'listo', 'entregado', '2026-09-15 17:21:00'),
(554, 32, 'listo', 'entregado', '2026-09-02 21:59:00'),
(555, 33, 'listo', 'entregado', '2026-09-12 13:08:00'),
(556, 34, 'listo', 'entregado', '2026-09-21 17:25:00'),
(557, 35, 'listo', 'entregado', '2026-10-17 21:55:00'),
(558, 36, 'listo', 'entregado', '2026-10-07 17:10:00'),
(559, 37, 'listo', 'entregado', '2026-10-05 21:42:00'),
(560, 38, 'listo', 'entregado', '2026-10-22 13:55:00'),
(561, 39, 'listo', 'entregado', '2026-10-18 18:53:00'),
(562, 40, 'listo', 'entregado', '2026-10-08 20:31:00'),
(563, 41, 'listo', 'entregado', '2026-10-13 16:07:00'),
(564, 42, 'listo', 'entregado', '2026-10-12 15:18:00'),
(565, 43, 'listo', 'entregado', '2026-10-01 20:03:00'),
(566, 44, 'listo', 'entregado', '2026-10-03 22:11:00'),
(567, 45, 'listo', 'entregado', '2026-10-09 22:24:00'),
(568, 46, 'listo', 'entregado', '2026-10-15 17:27:00'),
(569, 47, 'listo', 'entregado', '2026-10-20 18:39:00'),
(570, 48, 'listo', 'entregado', '2026-10-21 17:19:00'),
(571, 49, 'listo', 'entregado', '2026-10-02 15:05:00'),
(572, 50, 'listo', 'entregado', '2026-10-08 22:21:00'),
(573, 51, 'listo', 'entregado', '2026-10-13 19:41:00'),
(574, 52, 'listo', 'entregado', '2026-10-25 21:21:00'),
(575, 53, 'listo', 'entregado', '2026-10-20 18:11:00'),
(576, 54, 'listo', 'entregado', '2026-10-14 17:24:00'),
(577, 55, 'listo', 'entregado', '2026-10-12 17:52:00'),
(578, 56, 'listo', 'entregado', '2026-10-18 18:15:00'),
(579, 57, 'listo', 'entregado', '2026-10-15 21:58:00'),
(580, 58, 'listo', 'entregado', '2026-10-17 11:27:00'),
(581, 59, 'listo', 'entregado', '2026-10-07 21:08:00'),
(582, 60, 'listo', 'entregado', '2026-10-15 17:17:00'),
(583, 61, 'listo', 'entregado', '2026-10-21 17:40:00'),
(584, 62, 'listo', 'entregado', '2026-10-12 17:12:00'),
(585, 63, 'listo', 'entregado', '2026-10-07 14:22:00'),
(586, 64, 'listo', 'entregado', '2026-10-15 19:36:00'),
(587, 65, 'listo', 'entregado', '2026-11-16 13:25:00'),
(588, 66, 'listo', 'entregado', '2026-11-16 12:07:00'),
(589, 67, 'listo', 'entregado', '2026-11-14 20:08:00'),
(590, 68, 'listo', 'entregado', '2026-11-04 14:12:00'),
(591, 69, 'listo', 'entregado', '2026-11-11 13:05:00'),
(592, 70, 'listo', 'entregado', '2026-11-18 18:21:00'),
(593, 71, 'listo', 'entregado', '2026-11-15 16:15:00'),
(594, 72, 'listo', 'entregado', '2026-11-11 13:36:00'),
(595, 73, 'listo', 'entregado', '2026-11-02 20:10:00'),
(596, 74, 'listo', 'entregado', '2026-11-15 12:56:00'),
(597, 75, 'listo', 'entregado', '2026-11-09 21:06:00'),
(598, 76, 'listo', 'entregado', '2026-11-08 18:13:00'),
(599, 77, 'listo', 'entregado', '2026-11-04 19:32:00'),
(600, 78, 'listo', 'entregado', '2026-11-10 13:37:00'),
(601, 79, 'listo', 'entregado', '2026-11-16 17:22:00'),
(602, 80, 'listo', 'entregado', '2026-11-15 13:49:00'),
(603, 81, 'listo', 'entregado', '2026-11-12 20:41:00'),
(604, 82, 'listo', 'entregado', '2026-11-02 16:30:00'),
(605, 83, 'listo', 'entregado', '2026-11-09 20:23:00'),
(606, 84, 'listo', 'entregado', '2026-11-09 13:37:00'),
(607, 85, 'listo', 'entregado', '2026-11-14 16:29:00'),
(608, 86, 'listo', 'entregado', '2026-11-10 21:09:00'),
(609, 87, 'listo', 'entregado', '2026-11-13 12:37:00'),
(610, 88, 'listo', 'entregado', '2026-11-02 11:52:00'),
(611, 89, 'listo', 'entregado', '2026-11-16 20:41:00'),
(612, 90, 'listo', 'entregado', '2026-11-07 12:57:00'),
(613, 91, 'listo', 'entregado', '2026-11-15 15:43:00'),
(614, 92, 'listo', 'entregado', '2026-11-11 14:19:00'),
(615, 93, 'listo', 'entregado', '2026-11-18 20:32:00'),
(616, 94, 'listo', 'entregado', '2026-11-06 15:32:00'),
(617, 4, 'en_preparacion', 'listo', '2026-11-21 08:53:02'),
(618, 4, 'listo', 'en_reparto', '2026-11-21 08:53:03'),
(619, 4, 'en_reparto', 'entregado', '2026-11-21 08:53:39'),
(620, 95, NULL, 'pendiente', '2026-11-21 09:02:15'),
(621, 95, 'pendiente', 'aceptado', '2026-11-21 09:03:27'),
(622, 95, 'aceptado', 'en_preparacion', '2026-11-21 09:03:31'),
(623, 95, 'en_preparacion', 'listo', '2026-11-21 09:03:53'),
(624, 95, 'listo', 'en_reparto', '2026-11-21 09:04:05'),
(625, 96, NULL, 'pendiente', '2026-11-23 00:17:51'),
(626, 96, 'pendiente', 'aceptado', '2026-11-23 00:18:13'),
(627, 96, 'aceptado', 'en_preparacion', '2026-11-23 00:18:15'),
(628, 96, 'en_preparacion', 'listo', '2026-11-23 00:18:17'),
(629, 96, 'listo', 'entregado', '2026-11-23 00:18:18'),
(630, 95, 'en_reparto', 'entregado', '2026-11-23 00:19:32'),
(631, 97, NULL, 'pendiente', '2026-11-23 00:19:57'),
(632, 97, 'pendiente', 'cancelado', '2026-11-23 00:29:36'),
(633, 98, NULL, 'pendiente', '2026-11-23 09:25:42'),
(634, 98, 'pendiente', 'aceptado', '2026-11-23 09:27:16'),
(635, 98, 'aceptado', 'cancelado', '2026-11-23 09:33:02'),
(636, 99, NULL, 'pendiente', '2026-11-23 09:41:22'),
(637, 99, 'pendiente', 'cancelado', '2026-11-23 09:52:00'),
(638, 100, NULL, 'pendiente', '2026-11-23 09:52:46'),
(639, 100, 'pendiente', 'aceptado', '2026-11-23 09:52:56'),
(640, 100, 'aceptado', 'cancelado', '2026-11-23 10:00:22'),
(641, 101, NULL, 'pendiente', '2026-11-23 10:01:10'),
(642, 101, 'pendiente', 'cancelado', '2026-11-23 10:13:02'),
(643, 102, NULL, 'pendiente', '2026-11-23 10:16:56'),
(644, 102, 'pendiente', 'aceptado', '2026-11-23 10:21:47'),
(645, 103, NULL, 'pendiente', '2026-11-23 10:22:21'),
(646, 103, 'pendiente', 'aceptado', '2026-11-23 10:23:21'),
(647, 102, 'aceptado', 'en_preparacion', '2026-11-23 10:23:23'),
(648, 102, 'en_preparacion', 'listo', '2026-11-23 10:29:22'),
(649, 102, 'listo', 'en_reparto', '2026-11-23 10:29:23'),
(650, 104, NULL, 'pendiente', '2026-11-23 10:35:58'),
(651, 104, 'pendiente', 'aceptado', '2026-11-23 10:36:27'),
(652, 104, 'aceptado', 'en_preparacion', '2026-11-23 10:36:46'),
(653, 104, 'en_preparacion', 'listo', '2026-11-23 10:36:54'),
(654, 104, 'listo', 'en_reparto', '2026-11-23 10:37:11'),
(655, 102, 'en_reparto', 'entregado', '2026-11-23 10:37:24'),
(656, 104, 'en_reparto', 'entregado', '2026-11-23 10:37:35'),
(657, 103, 'aceptado', 'en_preparacion', '2026-11-23 10:38:08'),
(658, 103, 'en_preparacion', 'listo', '2026-11-23 10:38:09'),
(659, 103, 'listo', 'entregado', '2026-11-23 10:38:10'),
(660, 105, NULL, 'pendiente', '2026-11-23 10:50:55'),
(661, 106, NULL, 'pendiente', '2026-11-23 10:52:10'),
(662, 106, 'pendiente', 'aceptado', '2026-11-23 10:52:19'),
(663, 105, 'pendiente', 'aceptado', '2026-11-23 10:52:20'),
(664, 106, 'aceptado', 'en_preparacion', '2026-11-23 10:52:33'),
(665, 105, 'aceptado', 'en_preparacion', '2026-11-23 10:53:07'),
(666, 106, 'en_preparacion', 'listo', '2026-11-23 10:53:22'),
(667, 105, 'en_preparacion', 'listo', '2026-11-23 10:53:30'),
(668, 106, 'listo', 'en_reparto', '2026-11-23 10:53:44'),
(669, 105, 'listo', 'entregado', '2026-11-23 10:53:47'),
(670, 107, NULL, 'pendiente', '2026-11-23 11:50:55'),
(671, 106, 'en_reparto', 'entregado', '2026-11-23 11:51:04'),
(672, 107, 'pendiente', 'aceptado', '2026-11-23 11:51:11'),
(673, 107, 'aceptado', 'en_preparacion', '2026-11-23 11:51:20'),
(674, 107, 'en_preparacion', 'listo', '2026-11-23 11:51:34'),
(675, 107, 'listo', 'entregado', '2026-11-23 11:51:52'),
(676, 108, NULL, 'pendiente', '2026-11-23 11:58:18'),
(677, 108, 'pendiente', 'aceptado', '2026-11-23 11:58:36'),
(678, 108, 'aceptado', 'en_preparacion', '2026-11-23 11:58:54'),
(679, 108, 'en_preparacion', 'listo', '2026-11-23 11:59:20'),
(680, 108, 'listo', 'en_reparto', '2026-11-23 11:59:35'),
(681, 108, 'en_reparto', 'entregado', '2026-11-23 11:59:53'),
(682, 109, NULL, 'pendiente', '2026-11-23 13:34:26'),
(683, 109, 'pendiente', 'aceptado', '2026-11-23 13:34:41'),
(684, 109, 'aceptado', 'en_preparacion', '2026-11-23 13:34:57'),
(685, 109, 'en_preparacion', 'listo', '2026-11-23 13:35:19'),
(686, 109, 'listo', 'entregado', '2026-11-23 13:35:27'),
(687, 110, NULL, 'pendiente', '2026-11-23 13:36:24'),
(688, 111, NULL, 'pendiente', '2026-11-23 13:37:05'),
(689, 111, 'pendiente', 'aceptado', '2026-11-23 13:37:20'),
(690, 110, 'pendiente', 'aceptado', '2026-11-23 13:39:06'),
(691, 110, 'aceptado', 'en_preparacion', '2026-11-23 13:39:07'),
(692, 111, 'aceptado', 'en_preparacion', '2026-11-23 13:39:11'),
(693, 111, 'en_preparacion', 'listo', '2026-11-23 13:39:18'),
(694, 111, 'listo', 'entregado', '2026-11-23 13:39:33'),
(695, 110, 'en_preparacion', 'listo', '2026-11-23 13:39:38'),
(696, 110, 'listo', 'entregado', '2026-11-23 13:39:39'),
(697, 112, NULL, 'pendiente', '2026-11-23 13:44:52'),
(698, 113, NULL, 'pendiente', '2026-11-23 13:45:46'),
(699, 113, 'pendiente', 'aceptado', '2026-11-23 13:46:00'),
(700, 112, 'pendiente', 'aceptado', '2026-11-23 13:46:10'),
(701, 112, 'aceptado', 'en_preparacion', '2026-11-23 13:46:18'),
(702, 113, 'aceptado', 'en_preparacion', '2026-11-23 13:46:32'),
(703, 113, 'en_preparacion', 'listo', '2026-11-23 13:46:35'),
(704, 112, 'en_preparacion', 'listo', '2026-11-23 13:46:43'),
(705, 112, 'listo', 'en_reparto', '2026-11-23 13:46:56'),
(706, 112, 'en_reparto', 'entregado', '2026-11-23 13:47:02'),
(707, 113, 'listo', 'entregado', '2026-11-23 13:47:32'),
(708, 114, NULL, 'pendiente', '2026-11-23 13:52:28'),
(709, 114, 'pendiente', 'aceptado', '2026-11-23 13:52:50'),
(710, 114, 'aceptado', 'en_preparacion', '2026-11-23 13:52:54'),
(711, 114, 'en_preparacion', 'listo', '2026-11-23 13:52:58'),
(712, 114, 'listo', 'en_reparto', '2026-11-23 13:53:05'),
(713, 114, 'en_reparto', 'entregado', '2026-11-23 13:53:11'),
(714, 115, NULL, 'pendiente', '2026-11-23 14:13:17'),
(715, 115, 'pendiente', 'aceptado', '2026-11-23 14:14:10'),
(716, 115, 'aceptado', 'en_preparacion', '2026-11-23 14:14:17'),
(717, 115, 'en_preparacion', 'listo', '2026-11-23 14:14:21'),
(718, 115, 'listo', 'en_reparto', '2026-11-23 14:14:25'),
(719, 115, 'en_reparto', 'entregado', '2026-11-23 14:16:00'),
(720, 116, NULL, 'pendiente', '2026-11-23 14:20:12'),
(721, 116, 'pendiente', 'aceptado', '2026-11-23 14:20:53'),
(722, 116, 'aceptado', 'en_preparacion', '2026-11-23 14:20:56'),
(723, 116, 'en_preparacion', 'listo', '2026-11-23 14:21:02'),
(724, 116, 'listo', 'en_reparto', '2026-11-23 14:21:06'),
(725, 116, 'en_reparto', 'entregado', '2026-11-23 14:22:04'),
(726, 117, NULL, 'pendiente', '2026-11-23 14:24:17'),
(727, 117, 'pendiente', 'aceptado', '2026-11-23 14:24:27'),
(728, 117, 'aceptado', 'en_preparacion', '2026-11-23 14:24:32'),
(729, 117, 'en_preparacion', 'listo', '2026-11-23 14:25:20'),
(730, 117, 'listo', 'en_reparto', '2026-11-23 14:25:28'),
(731, 117, 'en_reparto', 'entregado', '2026-11-23 14:26:46'),
(732, 118, NULL, 'pendiente', '2026-11-23 14:28:14'),
(733, 118, 'pendiente', 'aceptado', '2026-11-23 14:28:35'),
(734, 118, 'aceptado', 'en_preparacion', '2026-11-23 14:28:40'),
(735, 118, 'en_preparacion', 'listo', '2026-11-23 14:28:43'),
(736, 118, 'listo', 'en_reparto', '2026-11-23 14:28:49'),
(737, 118, 'en_reparto', 'entregado', '2026-11-23 14:29:02'),
(738, 119, NULL, 'pendiente', '2026-11-23 15:34:19'),
(739, 119, 'pendiente', 'aceptado', '2026-11-23 15:34:59'),
(740, 119, 'aceptado', 'en_preparacion', '2026-11-23 15:35:00'),
(741, 119, 'en_preparacion', 'listo', '2026-11-23 15:35:00'),
(742, 119, 'listo', 'entregado', '2026-11-23 15:35:01'),
(743, 120, NULL, 'pendiente', '2026-11-23 15:35:55'),
(744, 120, 'pendiente', 'aceptado', '2026-11-23 15:39:15'),
(745, 120, 'aceptado', 'en_preparacion', '2026-11-23 15:39:15'),
(746, 120, 'en_preparacion', 'listo', '2026-11-23 15:39:16'),
(747, 120, 'listo', 'en_reparto', '2026-11-23 15:39:16'),
(748, 120, 'en_reparto', 'entregado', '2026-11-23 15:39:17'),
(749, 121, NULL, 'pendiente', '2026-11-23 15:39:33'),
(750, 122, NULL, 'pendiente', '2026-11-23 15:48:03'),
(751, 121, 'pendiente', 'aceptado', '2026-11-23 15:48:23'),
(752, 122, 'pendiente', 'aceptado', '2026-11-23 15:49:29'),
(753, 122, 'aceptado', 'en_preparacion', '2026-11-23 15:49:32'),
(754, 122, 'en_preparacion', 'listo', '2026-11-23 15:49:36'),
(755, 121, 'aceptado', 'en_preparacion', '2026-11-23 15:49:42'),
(756, 121, 'en_preparacion', 'listo', '2026-11-23 15:49:48'),
(757, 121, 'listo', 'entregado', '2026-11-23 15:50:04'),
(758, 122, 'listo', 'entregado', '2026-11-23 15:50:08'),
(759, 123, NULL, 'pendiente', '2026-11-23 17:46:08'),
(760, 123, 'pendiente', 'aceptado', '2026-11-23 17:46:20'),
(761, 123, 'aceptado', 'en_preparacion', '2026-11-23 17:46:29'),
(762, 123, 'en_preparacion', 'listo', '2026-11-23 17:46:33'),
(763, 123, 'listo', 'entregado', '2026-11-23 17:46:45'),
(764, 124, NULL, 'pendiente', '2026-11-23 17:47:42'),
(765, 124, 'pendiente', 'aceptado', '2026-11-23 17:48:03'),
(766, 124, 'aceptado', 'en_preparacion', '2026-11-23 17:48:08'),
(767, 124, 'en_preparacion', 'listo', '2026-11-23 17:48:13'),
(768, 124, 'listo', 'en_reparto', '2026-11-23 17:48:22'),
(769, 124, 'en_reparto', 'entregado', '2026-11-23 17:48:45'),
(770, 125, NULL, 'pendiente', '2026-11-23 18:26:03'),
(771, 125, 'pendiente', 'aceptado', '2026-11-23 18:26:28'),
(772, 125, 'aceptado', 'en_preparacion', '2026-11-23 18:26:34'),
(773, 125, 'en_preparacion', 'listo', '2026-11-23 18:26:39'),
(774, 125, 'listo', 'entregado', '2026-11-23 18:26:42'),
(775, 126, NULL, 'pendiente', '2026-11-23 18:27:54'),
(776, 126, 'pendiente', 'aceptado', '2026-11-23 18:28:19'),
(777, 126, 'aceptado', 'en_preparacion', '2026-11-23 18:28:25'),
(778, 126, 'en_preparacion', 'listo', '2026-11-23 18:28:30'),
(779, 126, 'listo', 'en_reparto', '2026-11-23 18:28:38'),
(780, 126, 'en_reparto', 'entregado', '2026-11-23 18:29:00'),
(781, 127, NULL, 'pendiente', '2026-11-23 19:49:57'),
(782, 128, NULL, 'pendiente', '2026-11-23 19:51:49'),
(783, 127, 'pendiente', 'aceptado', '2026-11-23 19:56:28'),
(784, 127, 'aceptado', 'en_preparacion', '2026-11-23 19:56:28'),
(785, 128, 'pendiente', 'aceptado', '2026-11-23 19:56:33'),
(786, 128, 'aceptado', 'en_preparacion', '2026-11-23 19:56:35'),
(787, 129, NULL, 'pendiente', '2026-11-23 20:15:45'),
(788, 127, 'en_preparacion', 'listo', '2026-11-23 20:25:15'),
(789, 129, 'pendiente', 'aceptado', '2026-11-23 20:25:25'),
(790, 129, 'aceptado', 'en_preparacion', '2026-11-23 20:25:25'),
(791, 129, 'en_preparacion', 'listo', '2026-11-23 20:25:50'),
(792, 129, 'listo', 'en_reparto', '2026-11-23 20:25:56'),
(793, 130, NULL, 'pendiente', '2026-11-26 19:39:46'),
(794, 127, 'listo', 'entregado', '2026-11-26 19:41:00'),
(795, 128, 'en_preparacion', 'listo', '2026-11-26 19:41:03'),
(796, 128, 'listo', 'entregado', '2026-11-26 19:41:07'),
(797, 129, 'en_reparto', 'entregado', '2026-11-26 19:41:26'),
(798, 130, 'pendiente', 'aceptado', '2026-11-26 19:41:47'),
(799, 130, 'aceptado', 'en_preparacion', '2026-11-26 19:41:56'),
(800, 130, 'en_preparacion', 'listo', '2026-11-26 19:42:00'),
(801, 130, 'listo', 'entregado', '2026-11-26 19:54:17'),
(802, 131, NULL, 'pendiente', '2026-11-27 09:19:25'),
(803, 131, 'pendiente', 'aceptado', '2026-11-27 09:19:36'),
(804, 131, 'aceptado', 'en_preparacion', '2026-11-27 09:19:47'),
(805, 131, 'en_preparacion', 'listo', '2026-11-27 09:19:48'),
(806, 131, 'listo', 'entregado', '2026-11-27 09:19:53'),
(807, 132, NULL, 'pendiente', '2026-11-27 09:39:16'),
(808, 132, 'pendiente', 'aceptado', '2026-11-27 09:39:23'),
(809, 132, 'aceptado', 'en_preparacion', '2026-11-27 09:39:24'),
(810, 132, 'en_preparacion', 'listo', '2026-11-27 09:39:29'),
(811, 132, 'listo', 'entregado', '2026-11-27 09:39:38'),
(812, 133, NULL, 'pendiente', '2026-11-27 09:56:32'),
(813, 133, 'pendiente', 'aceptado', '2026-11-27 09:56:48'),
(814, 133, 'aceptado', 'en_preparacion', '2026-11-27 09:56:56'),
(815, 133, 'en_preparacion', 'listo', '2026-11-27 09:56:57'),
(816, 133, 'listo', 'entregado', '2026-11-27 09:57:06'),
(817, 134, NULL, 'pendiente', '2026-11-27 10:43:20'),
(818, 134, 'pendiente', 'aceptado', '2026-11-27 10:43:25'),
(819, 134, 'aceptado', 'en_preparacion', '2026-11-27 10:46:18'),
(820, 134, 'en_preparacion', 'listo', '2026-11-27 10:47:37'),
(821, 134, 'listo', 'cancelado', '2026-11-27 10:49:56'),
(822, 135, NULL, 'pendiente', '2026-11-27 14:09:01'),
(823, 135, 'pendiente', 'aceptado', '2026-11-27 14:09:10'),
(824, 135, 'aceptado', 'en_preparacion', '2026-11-27 14:09:50'),
(825, 135, 'en_preparacion', 'listo', '2026-11-27 14:09:53'),
(826, 135, 'listo', 'entregado', '2026-11-27 14:09:59');

INSERT INTO `proveedores` (`id_proveedor`, `nombre`, `contacto`, `telefono`, `correo`, `direccion`, `estado`, `fecha_registro`) VALUES
(1, 'Proveedor Demo 1', NULL, NULL, NULL, NULL, 'activo', '2026-11-23 14:31:30'),
(2, 'Proveedor Demo 2', NULL, NULL, NULL, NULL, 'activo', '2026-11-23 14:37:50'),
(3, 'Proveedor Demo 3', NULL, NULL, NULL, NULL, 'activo', '2026-11-23 14:38:19'),
(4, 'Proveedor Demo 4', NULL, NULL, NULL, NULL, 'activo', '2026-11-23 14:39:07'),
(5, 'Proveedor Demo 5', NULL, NULL, NULL, NULL, 'activo', '2026-11-23 14:42:52'),
(6, 'Proveedor Demo 6', NULL, NULL, NULL, NULL, 'activo', '2026-11-23 14:42:52'),
(7, 'Proveedor Demo 7', NULL, NULL, NULL, NULL, 'activo', '2026-11-23 14:42:52'),
(8, 'Proveedor Demo 8', NULL, NULL, NULL, NULL, 'activo', '2026-11-23 14:42:52'),
(9, 'Proveedor Demo 9', NULL, NULL, NULL, NULL, 'activo', '2026-11-23 14:42:52'),
(10, 'Proveedor Demo 10', NULL, NULL, NULL, NULL, 'activo', '2026-11-23 14:42:52'),
(11, 'Proveedor Demo 11', NULL, NULL, NULL, NULL, 'activo', '2026-11-23 14:42:52'),
(12, 'Proveedor Demo 12', NULL, NULL, NULL, NULL, 'activo', '2026-11-23 14:42:52'),
(13, 'Proveedor Demo 13', NULL, NULL, NULL, NULL, 'activo', '2026-11-23 14:42:52');

INSERT INTO `ventas` (`id_venta`, `id_pedido`, `folio`, `fecha`, `subtotal`, `iva`, `total`, `estado`) VALUES
(1, 2, 'VEN-00000002', '2026-11-20 22:47:46', 119.83, 19.17, 139.00, 'registrada'),
(2, 1, 'VEN-00000001', '2026-11-20 22:47:50', 128.45, 20.55, 149.00, 'registrada'),
(3, 3, 'VEN-00000003', '2026-11-20 23:49:23', 291.38, 46.62, 338.00, 'registrada'),
(4, 5, 'VEN-DEMO-202609-001', '2026-09-08 13:56:00', 119.83, 19.17, 139.00, 'registrada'),
(5, 6, 'VEN-DEMO-202609-002', '2026-09-18 19:19:00', 385.34, 61.66, 447.00, 'registrada'),
(6, 7, 'VEN-DEMO-202609-003', '2026-09-16 18:23:00', 145.69, 23.31, 169.00, 'registrada'),
(7, 8, 'VEN-DEMO-202609-004', '2026-09-23 15:59:00', 239.66, 38.34, 278.00, 'registrada'),
(8, 9, 'VEN-DEMO-202609-005', '2026-09-22 20:47:00', 145.69, 23.31, 169.00, 'registrada'),
(9, 10, 'VEN-DEMO-202609-006', '2026-09-08 12:40:00', 437.07, 69.93, 507.00, 'registrada'),
(10, 11, 'VEN-DEMO-202609-007', '2026-09-03 17:29:00', 119.83, 19.17, 139.00, 'registrada'),
(11, 12, 'VEN-DEMO-202609-008', '2026-09-02 11:42:00', 128.45, 20.55, 149.00, 'registrada'),
(12, 13, 'VEN-DEMO-202609-009', '2026-09-01 11:59:00', 128.45, 20.55, 149.00, 'registrada'),
(13, 14, 'VEN-DEMO-202609-010', '2026-09-27 14:12:00', 128.45, 20.55, 149.00, 'registrada'),
(14, 15, 'VEN-DEMO-202609-011', '2026-09-04 14:12:00', 256.90, 41.10, 298.00, 'registrada'),
(15, 16, 'VEN-DEMO-202609-012', '2026-09-23 22:10:00', 128.45, 20.55, 149.00, 'registrada'),
(16, 17, 'VEN-DEMO-202609-013', '2026-09-05 12:08:00', 145.69, 23.31, 169.00, 'registrada'),
(17, 18, 'VEN-DEMO-202609-014', '2026-09-07 14:19:00', 119.83, 19.17, 139.00, 'registrada'),
(18, 19, 'VEN-DEMO-202609-015', '2026-09-03 16:11:00', 119.83, 19.17, 139.00, 'registrada'),
(19, 20, 'VEN-DEMO-202609-016', '2026-09-06 18:50:00', 119.83, 19.17, 139.00, 'registrada'),
(20, 21, 'VEN-DEMO-202609-017', '2026-09-03 12:10:00', 145.69, 23.31, 169.00, 'registrada'),
(21, 22, 'VEN-DEMO-202609-018', '2026-09-27 21:02:00', 128.45, 20.55, 149.00, 'registrada'),
(22, 23, 'VEN-DEMO-202609-019', '2026-09-27 17:53:00', 437.07, 69.93, 507.00, 'registrada'),
(23, 24, 'VEN-DEMO-202609-020', '2026-09-11 19:59:00', 256.90, 41.10, 298.00, 'registrada'),
(24, 25, 'VEN-DEMO-202609-021', '2026-09-09 18:01:00', 239.66, 38.34, 278.00, 'registrada'),
(25, 26, 'VEN-DEMO-202609-022', '2026-09-11 11:42:00', 128.45, 20.55, 149.00, 'registrada'),
(26, 27, 'VEN-DEMO-202609-023', '2026-09-02 14:24:00', 128.45, 20.55, 149.00, 'registrada'),
(27, 28, 'VEN-DEMO-202609-024', '2026-09-02 21:07:00', 239.66, 38.34, 278.00, 'registrada'),
(28, 29, 'VEN-DEMO-202609-025', '2026-09-25 18:49:00', 128.45, 20.55, 149.00, 'registrada'),
(29, 30, 'VEN-DEMO-202609-026', '2026-09-26 12:56:00', 119.83, 19.17, 139.00, 'registrada'),
(30, 31, 'VEN-DEMO-202609-027', '2026-09-15 17:26:00', 128.45, 20.55, 149.00, 'registrada'),
(31, 32, 'VEN-DEMO-202609-028', '2026-09-02 22:04:00', 359.48, 57.52, 417.00, 'registrada'),
(32, 33, 'VEN-DEMO-202609-029', '2026-09-12 13:13:00', 119.83, 19.17, 139.00, 'registrada'),
(33, 34, 'VEN-DEMO-202609-030', '2026-09-21 17:30:00', 291.38, 46.62, 338.00, 'registrada'),
(34, 35, 'VEN-DEMO-202610-001', '2026-10-17 22:00:00', 256.90, 41.10, 298.00, 'registrada'),
(35, 36, 'VEN-DEMO-202610-002', '2026-10-07 17:15:00', 256.90, 41.10, 298.00, 'registrada'),
(36, 37, 'VEN-DEMO-202610-003', '2026-10-05 21:47:00', 145.69, 23.31, 169.00, 'registrada'),
(37, 38, 'VEN-DEMO-202610-004', '2026-10-22 14:00:00', 256.90, 41.10, 298.00, 'registrada'),
(38, 39, 'VEN-DEMO-202610-005', '2026-10-18 18:58:00', 239.66, 38.34, 278.00, 'registrada'),
(39, 40, 'VEN-DEMO-202610-006', '2026-10-08 20:36:00', 291.38, 46.62, 338.00, 'registrada'),
(40, 41, 'VEN-DEMO-202610-007', '2026-10-13 16:12:00', 291.38, 46.62, 338.00, 'registrada'),
(41, 42, 'VEN-DEMO-202610-008', '2026-10-12 15:23:00', 385.34, 61.66, 447.00, 'registrada'),
(42, 43, 'VEN-DEMO-202610-009', '2026-10-01 20:08:00', 119.83, 19.17, 139.00, 'registrada'),
(43, 44, 'VEN-DEMO-202610-010', '2026-10-03 22:16:00', 145.69, 23.31, 169.00, 'registrada'),
(44, 45, 'VEN-DEMO-202610-011', '2026-10-09 22:29:00', 51.72, 8.28, 60.00, 'registrada'),
(45, 46, 'VEN-DEMO-202610-012', '2026-10-15 17:32:00', 256.90, 41.10, 298.00, 'registrada'),
(46, 47, 'VEN-DEMO-202610-013', '2026-10-20 18:44:00', 256.90, 41.10, 298.00, 'registrada'),
(47, 48, 'VEN-DEMO-202610-014', '2026-10-21 17:24:00', 128.45, 20.55, 149.00, 'registrada'),
(48, 49, 'VEN-DEMO-202610-015', '2026-10-02 15:10:00', 145.69, 23.31, 169.00, 'registrada'),
(49, 50, 'VEN-DEMO-202610-016', '2026-10-08 22:26:00', 119.83, 19.17, 139.00, 'registrada'),
(50, 51, 'VEN-DEMO-202610-017', '2026-10-13 19:46:00', 145.69, 23.31, 169.00, 'registrada'),
(51, 52, 'VEN-DEMO-202610-018', '2026-10-25 21:26:00', 385.34, 61.66, 447.00, 'registrada'),
(52, 53, 'VEN-DEMO-202610-019', '2026-10-20 18:16:00', 119.83, 19.17, 139.00, 'registrada'),
(53, 54, 'VEN-DEMO-202610-020', '2026-10-14 17:29:00', 385.34, 61.66, 447.00, 'registrada'),
(54, 55, 'VEN-DEMO-202610-021', '2026-10-12 17:57:00', 359.48, 57.52, 417.00, 'registrada'),
(55, 56, 'VEN-DEMO-202610-022', '2026-10-18 18:20:00', 256.90, 41.10, 298.00, 'registrada'),
(56, 57, 'VEN-DEMO-202610-023', '2026-10-15 22:03:00', 145.69, 23.31, 169.00, 'registrada'),
(57, 58, 'VEN-DEMO-202610-024', '2026-10-17 11:32:00', 437.07, 69.93, 507.00, 'registrada'),
(58, 59, 'VEN-DEMO-202610-025', '2026-10-07 21:13:00', 145.69, 23.31, 169.00, 'registrada'),
(59, 60, 'VEN-DEMO-202610-026', '2026-10-15 17:22:00', 291.38, 46.62, 338.00, 'registrada'),
(60, 61, 'VEN-DEMO-202610-027', '2026-10-21 17:45:00', 145.69, 23.31, 169.00, 'registrada'),
(61, 62, 'VEN-DEMO-202610-028', '2026-10-12 17:17:00', 359.48, 57.52, 417.00, 'registrada'),
(62, 63, 'VEN-DEMO-202610-029', '2026-10-07 14:27:00', 51.72, 8.28, 60.00, 'registrada'),
(63, 64, 'VEN-DEMO-202610-030', '2026-10-15 19:41:00', 145.69, 23.31, 169.00, 'registrada'),
(64, 65, 'VEN-DEMO-202611-001', '2026-11-16 13:30:00', 239.66, 38.34, 278.00, 'registrada'),
(65, 66, 'VEN-DEMO-202611-002', '2026-11-16 12:12:00', 145.69, 23.31, 169.00, 'registrada'),
(66, 67, 'VEN-DEMO-202611-003', '2026-11-14 20:13:00', 291.38, 46.62, 338.00, 'registrada'),
(67, 68, 'VEN-DEMO-202611-004', '2026-11-04 14:17:00', 128.45, 20.55, 149.00, 'registrada'),
(68, 69, 'VEN-DEMO-202611-005', '2026-11-11 13:10:00', 256.90, 41.10, 298.00, 'registrada'),
(69, 70, 'VEN-DEMO-202611-006', '2026-11-18 18:26:00', 385.34, 61.66, 447.00, 'registrada'),
(70, 71, 'VEN-DEMO-202611-007', '2026-11-15 16:20:00', 145.69, 23.31, 169.00, 'registrada'),
(71, 72, 'VEN-DEMO-202611-008', '2026-11-11 13:41:00', 119.83, 19.17, 139.00, 'registrada'),
(72, 73, 'VEN-DEMO-202611-009', '2026-11-02 20:15:00', 385.34, 61.66, 447.00, 'registrada'),
(73, 74, 'VEN-DEMO-202611-010', '2026-11-15 13:01:00', 256.90, 41.10, 298.00, 'registrada'),
(74, 75, 'VEN-DEMO-202611-011', '2026-11-09 21:11:00', 145.69, 23.31, 169.00, 'registrada'),
(75, 76, 'VEN-DEMO-202611-012', '2026-11-08 18:18:00', 128.45, 20.55, 149.00, 'registrada'),
(76, 77, 'VEN-DEMO-202611-013', '2026-11-04 19:37:00', 145.69, 23.31, 169.00, 'registrada'),
(77, 78, 'VEN-DEMO-202611-014', '2026-11-10 13:42:00', 385.34, 61.66, 447.00, 'registrada'),
(78, 79, 'VEN-DEMO-202611-015', '2026-11-16 17:27:00', 291.38, 46.62, 338.00, 'registrada'),
(79, 80, 'VEN-DEMO-202611-016', '2026-11-15 13:54:00', 385.34, 61.66, 447.00, 'registrada'),
(80, 81, 'VEN-DEMO-202611-017', '2026-11-12 20:46:00', 359.48, 57.52, 417.00, 'registrada'),
(81, 82, 'VEN-DEMO-202611-018', '2026-11-02 16:35:00', 145.69, 23.31, 169.00, 'registrada'),
(82, 83, 'VEN-DEMO-202611-019', '2026-11-09 20:28:00', 359.48, 57.52, 417.00, 'registrada'),
(83, 84, 'VEN-DEMO-202611-020', '2026-11-09 13:42:00', 145.69, 23.31, 169.00, 'registrada'),
(84, 85, 'VEN-DEMO-202611-021', '2026-11-14 16:34:00', 51.72, 8.28, 60.00, 'registrada'),
(85, 86, 'VEN-DEMO-202611-022', '2026-11-10 21:14:00', 256.90, 41.10, 298.00, 'registrada'),
(86, 87, 'VEN-DEMO-202611-023', '2026-11-13 12:42:00', 145.69, 23.31, 169.00, 'registrada'),
(87, 88, 'VEN-DEMO-202611-024', '2026-11-02 11:57:00', 385.34, 61.66, 447.00, 'registrada'),
(88, 89, 'VEN-DEMO-202611-025', '2026-11-16 20:46:00', 256.90, 41.10, 298.00, 'registrada'),
(89, 90, 'VEN-DEMO-202611-026', '2026-11-07 13:02:00', 119.83, 19.17, 139.00, 'registrada'),
(90, 91, 'VEN-DEMO-202611-027', '2026-11-15 15:48:00', 256.90, 41.10, 298.00, 'registrada'),
(91, 92, 'VEN-DEMO-202611-028', '2026-11-11 14:24:00', 145.69, 23.31, 169.00, 'registrada'),
(92, 93, 'VEN-DEMO-202611-029', '2026-11-18 20:37:00', 155.17, 24.83, 180.00, 'registrada'),
(93, 94, 'VEN-DEMO-202611-030', '2026-11-06 15:37:00', 239.66, 38.34, 278.00, 'registrada'),
(94, 114, 'VEN-00000114', '2026-11-23 13:54:57', 145.69, 23.31, 169.00, 'registrada');

ALTER TABLE `categorias`
  ADD PRIMARY KEY (`id_categoria`),
  ADD UNIQUE KEY `nombre` (`nombre`);

--
-- Indexes for table `clientes`
--
ALTER TABLE `clientes`
  ADD PRIMARY KEY (`id_usuario`),
  ADD KEY `idx_clientes_nombre` (`nombre`,`apellido_paterno`),
  ADD KEY `idx_clientes_correo` (`correo`);

--
-- Indexes for table `compras`
--
ALTER TABLE `compras`
  ADD PRIMARY KEY (`id_compra`),
  ADD KEY `id_proveedor` (`id_proveedor`);

--
-- Indexes for table `compra_detalles`
--
ALTER TABLE `compra_detalles`
  ADD PRIMARY KEY (`id_detalle`),
  ADD KEY `id_compra` (`id_compra`),
  ADD KEY `id_ingrediente` (`id_ingrediente`);

--
-- Indexes for table `empleados`
--
ALTER TABLE `empleados`
  ADD PRIMARY KEY (`id_empleado`),
  ADD UNIQUE KEY `correo` (`correo`),
  ADD KEY `id_rol` (`id_rol`);

--
-- Indexes for table `ingredientes`
--
ALTER TABLE `ingredientes`
  ADD PRIMARY KEY (`id_ingrediente`),
  ADD UNIQUE KEY `nombre` (`nombre`),
  ADD KEY `id_unidad` (`id_unidad`);

--
-- Indexes for table `ingrediente_proveedores`
--
ALTER TABLE `ingrediente_proveedores`
  ADD PRIMARY KEY (`id_ingrediente`,`id_proveedor`),
  ADD KEY `fk_ip_proveedor` (`id_proveedor`);

--
-- Indexes for table `inventario_productos_terminados`
--
ALTER TABLE `inventario_productos_terminados`
  ADD PRIMARY KEY (`id_producto`);

--
-- Indexes for table `metodos_pago`
--
ALTER TABLE `metodos_pago`
  ADD PRIMARY KEY (`id_metodo`),
  ADD UNIQUE KEY `nombre` (`nombre`);

--
-- Indexes for table `movimientos_inventario`
--
ALTER TABLE `movimientos_inventario`
  ADD PRIMARY KEY (`id_movimiento`),
  ADD KEY `id_ingrediente` (`id_ingrediente`),
  ADD KEY `id_pedido` (`id_pedido`),
  ADD KEY `id_compra` (`id_compra`);

--
-- Indexes for table `movimientos_productos_terminados`
--
ALTER TABLE `movimientos_productos_terminados`
  ADD PRIMARY KEY (`id_movimiento`),
  ADD KEY `idx_mov_terminados_producto_fecha` (`id_producto`,`fecha`),
  ADD KEY `idx_mov_terminados_pedido` (`id_pedido`);

--
-- Indexes for table `pagos`
--
ALTER TABLE `pagos`
  ADD PRIMARY KEY (`id_pago`),
  ADD KEY `id_venta` (`id_venta`),
  ADD KEY `id_metodo` (`id_metodo`);

--
-- Indexes for table `pedidos`
--
ALTER TABLE `pedidos`
  ADD PRIMARY KEY (`id_pedido`),
  ADD UNIQUE KEY `folio` (`folio`),
  ADD UNIQUE KEY `uq_pedidos_seguimiento_token` (`seguimiento_token`),
  ADD KEY `idx_pedidos_fecha` (`fecha`),
  ADD KEY `idx_pedidos_estado` (`estado`),
  ADD KEY `fk_pedido_cliente` (`id_usuario`);

--
-- Indexes for table `pedido_detalles`
--
ALTER TABLE `pedido_detalles`
  ADD PRIMARY KEY (`id_detalle`),
  ADD KEY `fk_detalle_pedido` (`id_pedido`),
  ADD KEY `fk_detalle_producto` (`id_producto`);

--
-- Indexes for table `pedido_historial`
--
ALTER TABLE `pedido_historial`
  ADD PRIMARY KEY (`id_historial`),
  ADD KEY `idx_historial_pedido_fecha` (`id_pedido`,`fecha`);

--
-- Indexes for table `productos`
--
ALTER TABLE `productos`
  ADD PRIMARY KEY (`id_producto`),
  ADD KEY `idx_productos_nombre` (`nombre`),
  ADD KEY `fk_producto_categoria` (`id_categoria`);

--
-- Indexes for table `producto_ingredientes`
--
ALTER TABLE `producto_ingredientes`
  ADD PRIMARY KEY (`id_producto`,`id_ingrediente`),
  ADD KEY `id_ingrediente` (`id_ingrediente`);

--
-- Indexes for table `proveedores`
--
ALTER TABLE `proveedores`
  ADD PRIMARY KEY (`id_proveedor`);

--
-- Indexes for table `recetas`
--
ALTER TABLE `recetas`
  ADD PRIMARY KEY (`id_receta`),
  ADD UNIQUE KEY `uq_receta_producto_ingrediente` (`id_producto`,`id_ingrediente`),
  ADD KEY `id_ingrediente` (`id_ingrediente`);

--
-- Indexes for table `receta_imagenes`
--
ALTER TABLE `receta_imagenes`
  ADD PRIMARY KEY (`id_producto`);

--
-- Indexes for table `roles`
--
ALTER TABLE `roles`
  ADD PRIMARY KEY (`id_rol`),
  ADD UNIQUE KEY `nombre` (`nombre`);

--
-- Indexes for table `unidades_medida`
--
ALTER TABLE `unidades_medida`
  ADD PRIMARY KEY (`id_unidad`),
  ADD UNIQUE KEY `nombre` (`nombre`),
  ADD UNIQUE KEY `abreviatura` (`abreviatura`);

--
-- Indexes for table `ventas`
--
ALTER TABLE `ventas`
  ADD PRIMARY KEY (`id_venta`),
  ADD UNIQUE KEY `id_pedido` (`id_pedido`),
  ADD UNIQUE KEY `folio` (`folio`);

--
-- AUTO_INCREMENT for dumped tables
--

--
-- AUTO_INCREMENT for table `categorias`
--
ALTER TABLE `categorias`
  MODIFY `id_categoria` int NOT NULL AUTO_INCREMENT, AUTO_INCREMENT=7;

--
-- AUTO_INCREMENT for table `clientes`
--
ALTER TABLE `clientes`
  MODIFY `id_usuario` int NOT NULL AUTO_INCREMENT, AUTO_INCREMENT=23;

--
-- AUTO_INCREMENT for table `compras`
--
ALTER TABLE `compras`
  MODIFY `id_compra` int NOT NULL AUTO_INCREMENT;

--
-- AUTO_INCREMENT for table `compra_detalles`
--
ALTER TABLE `compra_detalles`
  MODIFY `id_detalle` int NOT NULL AUTO_INCREMENT;

--
-- AUTO_INCREMENT for table `empleados`
--
ALTER TABLE `empleados`
  MODIFY `id_empleado` int NOT NULL AUTO_INCREMENT, AUTO_INCREMENT=7;

--
-- AUTO_INCREMENT for table `ingredientes`
--
ALTER TABLE `ingredientes`
  MODIFY `id_ingrediente` int NOT NULL AUTO_INCREMENT, AUTO_INCREMENT=144;

--
-- AUTO_INCREMENT for table `metodos_pago`
--
ALTER TABLE `metodos_pago`
  MODIFY `id_metodo` int NOT NULL AUTO_INCREMENT, AUTO_INCREMENT=4;

--
-- AUTO_INCREMENT for table `movimientos_inventario`
--
ALTER TABLE `movimientos_inventario`
  MODIFY `id_movimiento` int NOT NULL AUTO_INCREMENT, AUTO_INCREMENT=477;

--
-- AUTO_INCREMENT for table `movimientos_productos_terminados`
--
ALTER TABLE `movimientos_productos_terminados`
  MODIFY `id_movimiento` bigint NOT NULL AUTO_INCREMENT;

--
-- AUTO_INCREMENT for table `pagos`
--
ALTER TABLE `pagos`
  MODIFY `id_pago` int NOT NULL AUTO_INCREMENT, AUTO_INCREMENT=95;

--
-- AUTO_INCREMENT for table `pedidos`
--
ALTER TABLE `pedidos`
  MODIFY `id_pedido` int NOT NULL AUTO_INCREMENT, AUTO_INCREMENT=136;

--
-- AUTO_INCREMENT for table `pedido_detalles`
--
ALTER TABLE `pedido_detalles`
  MODIFY `id_detalle` int NOT NULL AUTO_INCREMENT, AUTO_INCREMENT=170;

--
-- AUTO_INCREMENT for table `pedido_historial`
--
ALTER TABLE `pedido_historial`
  MODIFY `id_historial` int NOT NULL AUTO_INCREMENT, AUTO_INCREMENT=827;

--
-- AUTO_INCREMENT for table `productos`
--
ALTER TABLE `productos`
  MODIFY `id_producto` int NOT NULL AUTO_INCREMENT, AUTO_INCREMENT=55;

--
-- AUTO_INCREMENT for table `proveedores`
--
ALTER TABLE `proveedores`
  MODIFY `id_proveedor` int NOT NULL AUTO_INCREMENT, AUTO_INCREMENT=14;

--
-- AUTO_INCREMENT for table `recetas`
--
ALTER TABLE `recetas`
  MODIFY `id_receta` int NOT NULL AUTO_INCREMENT;

--
-- AUTO_INCREMENT for table `roles`
--
ALTER TABLE `roles`
  MODIFY `id_rol` int NOT NULL AUTO_INCREMENT, AUTO_INCREMENT=7;

--
-- AUTO_INCREMENT for table `unidades_medida`
--
ALTER TABLE `unidades_medida`
  MODIFY `id_unidad` int NOT NULL AUTO_INCREMENT, AUTO_INCREMENT=6;

--
-- AUTO_INCREMENT for table `ventas`
--
ALTER TABLE `ventas`
  MODIFY `id_venta` int NOT NULL AUTO_INCREMENT, AUTO_INCREMENT=95;

--
-- Constraints for dumped tables
--

--
-- Constraints for table `compras`
--
ALTER TABLE `compras`
  ADD CONSTRAINT `compras_ibfk_1` FOREIGN KEY (`id_proveedor`) REFERENCES `proveedores` (`id_proveedor`);

--
-- Constraints for table `compra_detalles`
--
ALTER TABLE `compra_detalles`
  ADD CONSTRAINT `compra_detalles_ibfk_1` FOREIGN KEY (`id_compra`) REFERENCES `compras` (`id_compra`) ON DELETE CASCADE,
  ADD CONSTRAINT `compra_detalles_ibfk_2` FOREIGN KEY (`id_ingrediente`) REFERENCES `ingredientes` (`id_ingrediente`);

--
-- Constraints for table `empleados`
--
ALTER TABLE `empleados`
  ADD CONSTRAINT `empleados_ibfk_1` FOREIGN KEY (`id_rol`) REFERENCES `roles` (`id_rol`);

--
-- Constraints for table `ingredientes`
--
ALTER TABLE `ingredientes`
  ADD CONSTRAINT `ingredientes_ibfk_1` FOREIGN KEY (`id_unidad`) REFERENCES `unidades_medida` (`id_unidad`);

--
-- Constraints for table `ingrediente_proveedores`
--
ALTER TABLE `ingrediente_proveedores`
  ADD CONSTRAINT `fk_ip_ingrediente` FOREIGN KEY (`id_ingrediente`) REFERENCES `ingredientes` (`id_ingrediente`) ON DELETE CASCADE,
  ADD CONSTRAINT `fk_ip_proveedor` FOREIGN KEY (`id_proveedor`) REFERENCES `proveedores` (`id_proveedor`) ON DELETE CASCADE;

--
-- Constraints for table `inventario_productos_terminados`
--
ALTER TABLE `inventario_productos_terminados`
  ADD CONSTRAINT `fk_inventario_terminados_producto` FOREIGN KEY (`id_producto`) REFERENCES `productos` (`id_producto`);

--
-- Constraints for table `movimientos_inventario`
--
ALTER TABLE `movimientos_inventario`
  ADD CONSTRAINT `movimientos_inventario_ibfk_1` FOREIGN KEY (`id_ingrediente`) REFERENCES `ingredientes` (`id_ingrediente`),
  ADD CONSTRAINT `movimientos_inventario_ibfk_2` FOREIGN KEY (`id_pedido`) REFERENCES `pedidos` (`id_pedido`),
  ADD CONSTRAINT `movimientos_inventario_ibfk_3` FOREIGN KEY (`id_compra`) REFERENCES `compras` (`id_compra`);

--
-- Constraints for table `movimientos_productos_terminados`
--
ALTER TABLE `movimientos_productos_terminados`
  ADD CONSTRAINT `fk_mov_terminados_pedido` FOREIGN KEY (`id_pedido`) REFERENCES `pedidos` (`id_pedido`),
  ADD CONSTRAINT `fk_mov_terminados_producto` FOREIGN KEY (`id_producto`) REFERENCES `productos` (`id_producto`);

--
-- Constraints for table `pagos`
--
ALTER TABLE `pagos`
  ADD CONSTRAINT `pagos_ibfk_1` FOREIGN KEY (`id_venta`) REFERENCES `ventas` (`id_venta`),
  ADD CONSTRAINT `pagos_ibfk_2` FOREIGN KEY (`id_metodo`) REFERENCES `metodos_pago` (`id_metodo`);

--
-- Constraints for table `pedidos`
--
ALTER TABLE `pedidos`
  ADD CONSTRAINT `fk_pedido_cliente` FOREIGN KEY (`id_usuario`) REFERENCES `clientes` (`id_usuario`) ON DELETE RESTRICT;

--
-- Constraints for table `pedido_detalles`
--
ALTER TABLE `pedido_detalles`
  ADD CONSTRAINT `fk_detalle_pedido` FOREIGN KEY (`id_pedido`) REFERENCES `pedidos` (`id_pedido`) ON DELETE CASCADE,
  ADD CONSTRAINT `fk_detalle_producto` FOREIGN KEY (`id_producto`) REFERENCES `productos` (`id_producto`) ON DELETE RESTRICT;

--
-- Constraints for table `pedido_historial`
--
ALTER TABLE `pedido_historial`
  ADD CONSTRAINT `fk_historial_pedido` FOREIGN KEY (`id_pedido`) REFERENCES `pedidos` (`id_pedido`) ON DELETE CASCADE;

--
-- Constraints for table `productos`
--
ALTER TABLE `productos`
  ADD CONSTRAINT `fk_producto_categoria` FOREIGN KEY (`id_categoria`) REFERENCES `categorias` (`id_categoria`) ON DELETE RESTRICT;

--
-- Constraints for table `producto_ingredientes`
--
ALTER TABLE `producto_ingredientes`
  ADD CONSTRAINT `producto_ingredientes_ibfk_1` FOREIGN KEY (`id_producto`) REFERENCES `productos` (`id_producto`) ON DELETE CASCADE,
  ADD CONSTRAINT `producto_ingredientes_ibfk_2` FOREIGN KEY (`id_ingrediente`) REFERENCES `ingredientes` (`id_ingrediente`);

--
-- Constraints for table `recetas`
--
ALTER TABLE `recetas`
  ADD CONSTRAINT `recetas_ibfk_1` FOREIGN KEY (`id_producto`) REFERENCES `productos` (`id_producto`),
  ADD CONSTRAINT `recetas_ibfk_2` FOREIGN KEY (`id_ingrediente`) REFERENCES `ingredientes` (`id_ingrediente`);

--
-- Constraints for table `receta_imagenes`
--
ALTER TABLE `receta_imagenes`
  ADD CONSTRAINT `fk_receta_imagen_producto` FOREIGN KEY (`id_producto`) REFERENCES `productos` (`id_producto`) ON DELETE CASCADE;

--
-- Constraints for table `ventas`
--
ALTER TABLE `ventas`
  ADD CONSTRAINT `ventas_ibfk_1` FOREIGN KEY (`id_pedido`) REFERENCES `pedidos` (`id_pedido`);
COMMIT;

/*!40101 SET CHARACTER_SET_CLIENT=@OLD_CHARACTER_SET_CLIENT */;
/*!40101 SET CHARACTER_SET_RESULTS=@OLD_CHARACTER_SET_RESULTS */;
/*!40101 SET COLLATION_CONNECTION=@OLD_COLLATION_CONNECTION */;

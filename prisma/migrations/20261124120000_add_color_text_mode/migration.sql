-- Add explicit color-text modes and a separate custom instruction field.
CREATE TYPE "ModoColorTexto" AS ENUM ('CATALOGO', 'NINGUNO', 'PERSONALIZADO');

ALTER TABLE "pedido_productos"
ADD COLUMN "color_texto_modo" "ModoColorTexto",
ADD COLUMN "color_texto_personalizado" TEXT;

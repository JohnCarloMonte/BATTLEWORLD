
import * as THREE from "three";

const OUTPUT_WIDTH = 2048;
const OUTPUT_HEIGHT = 1024;

// Relative bounds of the Battleworld map
// within Marvel's 1024 x 576 reference image.
const MAP_CROP = {
  left: 0.138,
  top: 0.225,
  width: 0.704,
  height: 0.714,
};

// Solve the Mollweide projection equation:
// 2θ + sin(2θ) = π sin(latitude)
function solveMollweideTheta(latitude: number): number {
  const target = Math.PI * Math.sin(latitude);
  let theta = latitude;

  for (let i = 0; i < 12; i++) {
    const value =
      2 * theta + Math.sin(2 * theta) - target;

    const derivative =
      2 + 2 * Math.cos(2 * theta);

    if (Math.abs(derivative) < 0.000001) {
      break;
    }

    theta -= value / derivative;
  }

  return theta;
}

export function createBattleworldEquirectangularTexture(
  image: HTMLImageElement
): THREE.CanvasTexture {
  if (!image.complete || !image.naturalWidth) {
    throw new Error("Battleworld reference image is not loaded.");
  }

  const sourceCanvas = document.createElement("canvas");

  sourceCanvas.width = image.naturalWidth;
  sourceCanvas.height = image.naturalHeight;

  const sourceContext = sourceCanvas.getContext("2d", {
    willReadFrequently: true,
  });

  if (!sourceContext) {
    throw new Error("Cannot create source map canvas.");
  }

  sourceContext.drawImage(image, 0, 0);

  const sourcePixels = sourceContext.getImageData(
    0,
    0,
    sourceCanvas.width,
    sourceCanvas.height
  );

  const outputCanvas = document.createElement("canvas");

  outputCanvas.width = OUTPUT_WIDTH;
  outputCanvas.height = OUTPUT_HEIGHT;

  const outputContext = outputCanvas.getContext("2d");

  if (!outputContext) {
    throw new Error("Cannot create output map canvas.");
  }

  const outputPixels = outputContext.createImageData(
    OUTPUT_WIDTH,
    OUTPUT_HEIGHT
  );

  const source = sourcePixels.data;
  const output = outputPixels.data;

  const mapLeft =
    MAP_CROP.left * sourceCanvas.width;

  const mapTop =
    MAP_CROP.top * sourceCanvas.height;

  const mapWidth =
    MAP_CROP.width * sourceCanvas.width;

  const mapHeight =
    MAP_CROP.height * sourceCanvas.height;

  // Convert each equirectangular pixel back to
  // its approximate position in the oval source map.
  for (let y = 0; y < OUTPUT_HEIGHT; y++) {
    const latitude =
      Math.PI / 2 -
      (y / (OUTPUT_HEIGHT - 1)) * Math.PI;

    const theta = solveMollweideTheta(latitude);

    const cosTheta = Math.cos(theta);
    const yNorm = Math.sin(theta);

    const sourceY = Math.round(
      mapTop + ((1 - yNorm) / 2) * mapHeight
    );

    for (let x = 0; x < OUTPUT_WIDTH; x++) {
      const longitude =
        ((x / (OUTPUT_WIDTH - 1)) * 2 - 1) *
        Math.PI;

      const xNorm =
        (longitude / Math.PI) * cosTheta;

      const sourceX = Math.round(
        mapLeft + ((xNorm + 1) / 2) * mapWidth
      );

      const sx = Math.max(
        0,
        Math.min(sourceCanvas.width - 1, sourceX)
      );

      const sy = Math.max(
        0,
        Math.min(sourceCanvas.height - 1, sourceY)
      );

      const sourceIndex =
        (sy * sourceCanvas.width + sx) * 4;

      const outputIndex =
        (y * OUTPUT_WIDTH + x) * 4;

      const red = source[sourceIndex];
      const green = source[sourceIndex + 1];
      const blue = source[sourceIndex + 2];

      // Replace near-black pixels outside the
      // map boundary with a dark space-ocean color.
      if (red + green + blue < 45) {
        output[outputIndex] = 7;
        output[outputIndex + 1] = 19;
        output[outputIndex + 2] = 38;
      } else {
        output[outputIndex] = red;
        output[outputIndex + 1] = green;
        output[outputIndex + 2] = blue;
      }

      output[outputIndex + 3] = 255;
    }
  }

  outputContext.putImageData(outputPixels, 0, 0);

  const texture = new THREE.CanvasTexture(outputCanvas);

  texture.colorSpace = THREE.SRGBColorSpace;
  texture.wrapS = THREE.RepeatWrapping;
  texture.wrapT = THREE.ClampToEdgeWrapping;

  texture.minFilter = THREE.LinearMipmapLinearFilter;
  texture.magFilter = THREE.LinearFilter;

  texture.generateMipmaps = true;

  // Center the longitude midpoint toward the camera.
  texture.offset.x = 0.25;

  texture.needsUpdate = true;

  return texture;
}

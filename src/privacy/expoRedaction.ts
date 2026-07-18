import * as ImageManipulator from 'expo-image-manipulator';
import { Rectangle } from '../domain/types';

export async function redactImageWithExpo(uri: string, rectangles: Rectangle[]): Promise<string> {
  const actions = rectangles.map((rectangle) => ({
    crop: {
      originX: rectangle.x,
      originY: rectangle.y,
      width: rectangle.width,
      height: rectangle.height
    }
  }));
  if (actions.length === 0) {
    return uri;
  }
  const result = await ImageManipulator.manipulateAsync(uri, actions, {
    compress: 1,
    format: ImageManipulator.SaveFormat.PNG
  });
  return result.uri;
}

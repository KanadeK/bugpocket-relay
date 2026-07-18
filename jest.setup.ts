jest.mock('expo-image-manipulator', () => ({
  SaveFormat: { PNG: 'png' },
  manipulateAsync: jest.fn(async (uri: string) => ({ uri, width: 1, height: 1 }))
}));

const mockPublish = jest.fn();
const mockUnpublish = jest.fn();
const mockStop = jest.fn();

jest.mock('react-native-zeroconf', () => {
  return {
    __esModule: true,
    default: class Z {
      publishService = mockPublish;
      unpublishService = mockUnpublish;
      stop = mockStop;
    },
  };
});

import { advertise } from '../mdns';

test('publishes service on advertise', () => {
  const adv = advertise({
    gameName: 'Kitchen Table',
    hostPlayer: 'Alice',
    port: 8080,
    playerCount: 1,
    maxPlayers: 8,
    version: '0.1.0',
    requiresPin: false,
  });
  expect(mockPublish).toHaveBeenCalledWith(
    'pocketpoker', 'tcp', 'local.', 'Kitchen Table', 8080,
    expect.objectContaining({ hostPlayer: 'Alice', requiresPin: '0' }),
  );
  adv.stop();
  expect(mockUnpublish).toHaveBeenCalledWith('Kitchen Table');
});

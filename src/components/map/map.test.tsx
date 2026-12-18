import { describe, it, expect, afterEach, vi } from 'vitest';
import { render, cleanup } from '@testing-library/react';
import Map from './map';
import { Marker, layerGroup } from 'leaflet';
import { mockCity, mockLocation, makeMockOffer } from '../../utils/mocks';

type MarkerInstance = {
    setIcon: ReturnType<typeof vi.fn>;
    addTo: ReturnType<typeof vi.fn>;
}

const { mockMap, mockLayerGroup, createdMarkers } = vi.hoisted(() => {
  const map = {
    addLayer: vi.fn(),
    removeLayer: vi.fn()
  };
  const layerGroupMock = {
    addTo: vi.fn()
  };
  layerGroupMock.addTo.mockReturnValue(layerGroupMock);

  const markers: MarkerInstance[] = [];
  return { mockMap: map, mockLayerGroup: layerGroupMock, createdMarkers: markers };
});

vi.mock('../../hooks/use-map/use-map', () => ({
  default: vi.fn(() => mockMap)
}));

vi.mock('leaflet', () => {
  const MarkerMock = vi.fn(() => {
    const marker = {} as MarkerInstance;
    marker.setIcon = vi.fn();
    marker.addTo = vi.fn();
    marker.setIcon.mockReturnValue(marker);
    marker.addTo.mockReturnValue(marker);
    createdMarkers.push(marker);
    return marker;
  });
  return {
    Icon: vi.fn(),
    Marker: MarkerMock,
    layerGroup: vi.fn(() => mockLayerGroup)
  };
});

const offers = [
  makeMockOffer({ id: '1', location: mockLocation }),
  makeMockOffer({
    id: '2',
    location: { latitude: 48.8584, longitude: 2.2945, zoom: 10 }
  })
];

afterEach(() => {
  cleanup();
  vi.clearAllMocks();
  createdMarkers.length = 0;
});

describe('Map component', () => {
  it('Must render map container div', () => {
    const { container } = render(
      <Map city={mockCity} offers={offers} activeMarker={undefined} />
    );

    expect(container.querySelector('div')).toBeInTheDocument();
  });

  it('Must create marker for each offer', () => {
    render(<Map city={mockCity} offers={offers} activeMarker={undefined} />);

    expect(Marker).toHaveBeenCalledTimes(offers.length);
    expect(Marker).toHaveBeenCalledWith({
      lat: mockLocation.latitude,
      lng: mockLocation.longitude
    });
  });

  it('Must add marker layer to map', () => {
    render(<Map city={mockCity} offers={offers} activeMarker={undefined} />);

    expect(layerGroup).toHaveBeenCalled();
    expect(mockLayerGroup.addTo).toHaveBeenCalledWith(mockMap);
  });

  it('Must use current icon for active marker offer', () => {
    render(<Map city={mockCity} offers={offers} activeMarker={mockLocation} />);

    expect(createdMarkers[0].setIcon).toHaveBeenCalled();
  });

  it('Must remove marker layer from map on unmount', () => {
    const { unmount } = render(<Map city={mockCity} offers={offers} activeMarker={undefined} />);

    unmount();
    expect(mockMap.removeLayer).toHaveBeenCalledWith(mockLayerGroup);
  });

  it('Must not create markers when offers array is empty', () => {
    render(<Map city={mockCity} offers={[]} activeMarker={undefined} />);

    expect(Marker).not.toHaveBeenCalled();
  });
});

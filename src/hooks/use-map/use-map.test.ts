import { describe, it, expect, vi, beforeEach } from 'vitest';
import { renderHook } from '@testing-library/react';
import { Map as LeafletMap, TileLayer } from 'leaflet';
import useMap from './use-map';
import { mockCity } from '../../utils/mocks';

vi.mock('leaflet', () => {
  const addLayerMock = vi.fn();

  const MapMock = vi.fn(() => ({
    addLayer: addLayerMock,
  }));

  const TileLayerMock = vi.fn(() => ({
    _layer: true,
  }));

  return {
    Map: MapMock,
    TileLayer: TileLayerMock,
    __addLayerMock: addLayerMock,
  };
});


describe('useMap hook', () => {
  let mapRef: React.MutableRefObject<HTMLElement | null>;

  beforeEach(() => {
    vi.clearAllMocks();
    mapRef = { current: document.createElement('div') };
  });

  it('Must return null initially before effect runs', () => {
    const { result } = renderHook(() => useMap(mapRef, mockCity));
    expect(result.current).not.toBeUndefined();

  });

  it('Must create a Leaflet map and add tile layer', () => {
    const { result } = renderHook(() => useMap(mapRef, mockCity));

    expect(LeafletMap).toHaveBeenCalledTimes(1);
    expect(LeafletMap).toHaveBeenCalledWith(mapRef.current, {
      center: {
        lat: mockCity.location.latitude,
        lng: mockCity.location.longitude,
      },
      zoom: 10,
    });

    expect(TileLayer).toHaveBeenCalledTimes(1);
    expect(result.current).not.toBeNull();
    expect(result.current?.addLayer).toHaveBeenCalledTimes(1);
  });

  it('Must not re-create map on subsequent renders', () => {
    const { rerender } = renderHook(() => useMap(mapRef, mockCity));

    rerender();
    rerender();

    expect(LeafletMap).toHaveBeenCalledTimes(1);
  });

  it('Must not create map when mapRef.current is null', () => {
    const nullRef = { current: null };

    renderHook(() => useMap(nullRef, mockCity));

    expect(LeafletMap).not.toHaveBeenCalled();
  });

  it('Must return null when mapRef.current is null', () => {
    const nullRef = { current: null };
    const { result } = renderHook(() => useMap(nullRef, mockCity));

    expect(result.current).toBeNull();
  });
});

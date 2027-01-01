import { MapPin, Navigation } from 'lucide-react';
import React from 'react';
import { SITE } from '../data/directory';

interface MapErrorBoundaryProps {
  children: React.ReactNode;
  label?: string;
  coords?: { lat: number; lng: number };
}

interface MapErrorBoundaryState {
  hasError: boolean;
}

export class MapErrorBoundary extends React.Component<
  MapErrorBoundaryProps,
  MapErrorBoundaryState
> {
  constructor(props: MapErrorBoundaryProps) {
    super(props);
    this.state = { hasError: false };
  }

  static getDerivedStateFromError(): MapErrorBoundaryState {
    return { hasError: true };
  }

  componentDidCatch(error: Error): void {
    console.error('Google Maps render error:', error);
  }

  render(): React.ReactNode {
    if (!this.state.hasError) {
      return this.props.children;
    }

    const coords = this.props.coords ?? SITE.officeCoords;
    const label = this.props.label ?? SITE.officeName;
    const mapsUrl = `https://www.google.com/maps/search/?api=1&query=${coords.lat},${coords.lng}`;

    return (
      <div className="w-full h-full min-h-[280px] flex flex-col items-center justify-center p-6 text-center bg-gradient-to-br from-slate-50 to-slate-100">
        <div className="w-11 h-11 rounded-full bg-[#0284C7]/10 text-[#0284C7] flex items-center justify-center mb-3">
          <MapPin className="w-5 h-5" />
        </div>
        <p className="font-display text-lg font-bold text-[#0B2545]">{label}</p>
        <p className="text-xs font-mono text-slate-500 mt-1 tabular-nums">
          GPS: {coords.lat.toFixed(5)}, {coords.lng.toFixed(5)}
        </p>
        <a
          href={mapsUrl}
          target="_blank"
          rel="noopener noreferrer"
          className="mt-4 inline-flex items-center gap-1.5 px-4 py-2 text-xs font-semibold text-white bg-[#0284C7] hover:bg-[#0369A1] rounded-lg transition-colors"
        >
          <Navigation className="w-3.5 h-3.5" />
          Open in Google Maps
        </a>
      </div>
    );
  }
}

import {
  AdvancedMarker,
  APIProvider,
  InfoWindow,
  Map as GoogleMap,
  Pin,
  useAdvancedMarkerRef,
  useMapsLibrary,
} from '@vis.gl/react-google-maps';
import { Clock, ExternalLink, MapPin, MessageCircle, Phone } from 'lucide-react';
import { useCallback, useEffect, useRef, useState } from 'react';
import type { StoreInfo } from '../types.ts';
import { MagneticButton } from './MagneticButton.tsx';

interface StoreLocationMapProps {
  storeInfo: StoreInfo;
}

// Civil Lines, Raipur baseline viewport center before Places refinement
const RAIPUR_CENTER = { lat: 21.2379, lng: 81.6462 };

function StoreMarkerLayer({
  storeInfo,
  onResolvedLocation,
}: {
  storeInfo: StoreInfo;
  onResolvedLocation: (coords: { lat: number; lng: number }, mapsUrl?: string) => void;
}) {
  const placesLib = useMapsLibrary('places');
  const [markerPosition, setMarkerPosition] = useState<{ lat: number; lng: number }>(RAIPUR_CENTER);
  const [placeUrl, setPlaceUrl] = useState<string | null>(null);
  const [infoOpen, setInfoOpen] = useState<boolean>(true);
  const [markerRef, marker] = useAdvancedMarkerRef();

  const lastQueryRef = useRef<string | null>(null);
  const inFlightRef = useRef<boolean>(false);

  useEffect(() => {
    const q = storeInfo.mapsSearchQuery.trim();
    if (!placesLib || !q || lastQueryRef.current === q || inFlightRef.current) return;

    let cancelled = false;
    inFlightRef.current = true;

    const lookupPlace = async () => {
      try {
        const { places } = await placesLib.Place.searchByText({
          textQuery: q,
          fields: ['displayName', 'location', 'googleMapsURI'],
          maxResultCount: 1,
        });
        if (cancelled) return;
        lastQueryRef.current = q;

        const first = places?.[0];
        if (first?.location) {
          const lat = first.location.lat();
          const lng = first.location.lng();
          const nextPos = { lat, lng };
          setMarkerPosition(nextPos);
          if (first.googleMapsURI) {
            setPlaceUrl(first.googleMapsURI);
          }
          onResolvedLocation(nextPos, first.googleMapsURI || undefined);
        }
      } catch (err: unknown) {
        if (cancelled) return;
        lastQueryRef.current = q;
        const msg = err instanceof Error ? err.message : String(err);
        if (
          msg.includes('RESOURCE_EXHAUSTED') ||
          msg.includes('OVER_QUERY_LIMIT') ||
          msg.includes('429')
        ) {
          window.dispatchEvent(new CustomEvent('gmp-quota-exceeded'));
        }
      } finally {
        inFlightRef.current = false;
      }
    };

    void lookupPlace();
    return () => {
      cancelled = true;
    };
  }, [placesLib, storeInfo.mapsSearchQuery, onResolvedLocation]);

  const handleClose = useCallback(() => setInfoOpen(false), []);

  return (
    <>
      <AdvancedMarker
        ref={markerRef}
        position={markerPosition}
        title={storeInfo.name}
        onClick={() => setInfoOpen(true)}
      >
        <Pin background="#0A0A0A" borderColor="#0A0A0A" glyphColor="#FFFFFF" scale={1.15} />
      </AdvancedMarker>

      {infoOpen && marker && (
        <InfoWindow anchor={marker} maxWidth={260} onCloseClick={handleClose}>
          <div className="p-1 text-[#0A0A0A]">
            <p className="font-semibold text-xs tracking-[0.12em] uppercase">{storeInfo.name}</p>
            <p className="mt-1 text-xs text-[#525252] leading-snug">{storeInfo.address}</p>
            {placeUrl && (
              <a
                href={placeUrl}
                target="_blank"
                rel="noopener noreferrer"
                className="mt-2 inline-block text-[11px] font-semibold underline text-[#0A0A0A]"
              >
                Open in Google Maps
              </a>
            )}
          </div>
        </InfoWindow>
      )}
    </>
  );
}

export function StoreLocationMap({ storeInfo }: StoreLocationMapProps) {
  const apiKey = (import.meta.env.VITE_GOOGLE_MAPS_API_KEY as string | undefined) || '';
  const [resolvedCenter, setResolvedCenter] = useState<{ lat: number; lng: number }>(RAIPUR_CENTER);
  const [resolvedMapsUrl, setResolvedMapsUrl] = useState<string | null>(null);

  const handleResolvedLocation = useCallback(
    (coords: { lat: number; lng: number }, mapsUrl?: string) => {
      setResolvedCenter(coords);
      if (mapsUrl) {
        setResolvedMapsUrl(mapsUrl);
      }
    },
    [],
  );

  const directionsHref =
    resolvedMapsUrl ||
    `https://www.google.com/maps/search/?api=1&query=${encodeURIComponent(
      `${storeInfo.name}, ${storeInfo.address}`,
    )}`;

  const callHref = `tel:${storeInfo.phone.replace(/\s+/g, '')}`;
  const whatsappHref = `https://wa.me/${storeInfo.whatsappNumber}?text=${encodeURIComponent(
    'Hello Tulsi Lifestyle, I would like directions / showroom assistance for your Civil Lines, Raipur store.',
  )}`;

  return (
    <section id="visit" className="bg-white border-b border-black/8">
      <div className="max-w-[1440px] mx-auto px-6 lg:px-12 py-20 lg:py-28">
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-10 lg:gap-14 items-stretch">
          {/* Store Details Column */}
          <div className="lg:col-span-5 flex flex-col justify-between">
            <div>
              <p className="text-xs font-medium tracking-[0.18em] uppercase text-[#6E6E6A]">
                Visit Our Showroom
              </p>
              <h2 className="mt-3 font-display text-4xl lg:text-5xl font-semibold tracking-[-0.02em] text-[#0A0A0A]">
                {storeInfo.name}
              </h2>

              <div className="mt-8 space-y-6 border-t border-black/10 pt-8">
                <div className="flex items-start gap-4">
                  <MapPin className="w-5 h-5 text-[#0A0A0A] shrink-0 mt-0.5" strokeWidth={1.5} />
                  <div>
                    <p className="text-xs font-semibold tracking-[0.12em] uppercase text-[#6E6E6A]">
                      Store Address
                    </p>
                    <p className="mt-1.5 text-base leading-relaxed text-[#0A0A0A]">
                      {storeInfo.address}
                    </p>
                  </div>
                </div>

                <div className="flex items-start gap-4">
                  <Phone className="w-5 h-5 text-[#0A0A0A] shrink-0 mt-0.5" strokeWidth={1.5} />
                  <div>
                    <p className="text-xs font-semibold tracking-[0.12em] uppercase text-[#6E6E6A]">
                      Direct Telephone
                    </p>
                    <a
                      href={callHref}
                      className="mt-1.5 inline-block font-mono text-base font-medium tabular-nums text-[#0A0A0A] hover:underline"
                    >
                      {storeInfo.phone}
                    </a>
                  </div>
                </div>

                <div className="flex items-start gap-4">
                  <Clock className="w-5 h-5 text-[#0A0A0A] shrink-0 mt-0.5" strokeWidth={1.5} />
                  <div>
                    <p className="text-xs font-semibold tracking-[0.12em] uppercase text-[#6E6E6A]">
                      Showroom Hours
                    </p>
                    <p className="mt-1.5 text-sm leading-relaxed text-[#0A0A0A]">
                      {storeInfo.hours}
                    </p>
                  </div>
                </div>
              </div>
            </div>

            <div className="mt-10 pt-8 border-t border-black/10 flex flex-wrap gap-3">
              <MagneticButton
                href={directionsHref}
                target="_blank"
                rel="noopener noreferrer"
                className="px-6 py-3.5 bg-[#0A0A0A] text-white text-xs font-semibold tracking-[0.14em] uppercase hover:bg-[#242424] transition-colors"
              >
                <ExternalLink className="w-3.5 h-3.5" />
                <span>Get Directions</span>
              </MagneticButton>

              <MagneticButton
                href={callHref}
                className="px-6 py-3.5 bg-white border border-[#0A0A0A] text-[#0A0A0A] text-xs font-semibold tracking-[0.14em] uppercase hover:bg-[#F5F5F3] transition-colors"
              >
                <Phone className="w-3.5 h-3.5" />
                <span>Call Now</span>
              </MagneticButton>

              <MagneticButton
                href={whatsappHref}
                target="_blank"
                rel="noopener noreferrer"
                className="px-6 py-3.5 bg-[#F6F6F4] border border-black/15 text-[#0A0A0A] text-xs font-semibold tracking-[0.14em] uppercase hover:bg-[#ECECE8] transition-colors"
              >
                <MessageCircle className="w-3.5 h-3.5" />
                <span>WhatsApp</span>
              </MagneticButton>
            </div>
          </div>

          {/* Interactive Google Maps Platform Container */}
          <div className="lg:col-span-7">
            <div className="w-full h-[420px] lg:h-full min-h-[420px] border border-black/10 bg-[#F6F6F4] overflow-hidden relative">
              {apiKey ? (
                <APIProvider apiKey={apiKey} libraries={['marker', 'places']} language="en" region="IN">
                  <GoogleMap
                    mapId="DEMO_MAP_ID"
                    center={resolvedCenter}
                    defaultZoom={16}
                    gestureHandling="cooperative"
                    internalUsageAttributionIds={['gmp_mcp_codeassist_v1_aistudio']}
                    style={{ width: '100%', height: '100%' }}
                  >
                    <StoreMarkerLayer
                      storeInfo={storeInfo}
                      onResolvedLocation={handleResolvedLocation}
                    />
                  </GoogleMap>
                </APIProvider>
              ) : (
                <div className="w-full h-full flex flex-col items-center justify-center p-10 text-center">
                  <MapPin className="w-8 h-8 text-[#0A0A0A]" />
                  <p className="mt-4 font-display text-2xl text-[#0A0A0A]">
                    Civil Lines, Raipur Showroom
                  </p>
                  <p className="mt-2 max-w-md text-sm text-[#525252]">{storeInfo.address}</p>
                  <a
                    href={directionsHref}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="mt-6 px-6 py-3 bg-[#0A0A0A] text-white text-xs font-semibold tracking-[0.12em] uppercase"
                  >
                    Open Google Maps
                  </a>
                </div>
              )}
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}

import { useEffect, useRef, useState } from 'react'
import { MapContainer, TileLayer, useMap } from 'react-leaflet'
import L from 'leaflet'
import 'leaflet/dist/leaflet.css'
import 'leaflet-routing-machine/dist/leaflet-routing-machine.css'
import 'leaflet-routing-machine'

delete L.Icon.Default.prototype._getIconUrl
L.Icon.Default.mergeOptions({
  iconRetinaUrl: 'https://cdnjs.cloudflare.com/ajax/libs/leaflet/1.9.4/images/marker-icon-2x.png',
  iconUrl: 'https://cdnjs.cloudflare.com/ajax/libs/leaflet/1.9.4/images/marker-icon.png',
  shadowUrl: 'https://cdnjs.cloudflare.com/ajax/libs/leaflet/1.9.4/images/marker-shadow.png',
})

const RESTAURANT_ADDRESS = 'Jurowiecka 19, Białystok, Polska'

async function geocode(address) {
  const url = `https://nominatim.openstreetmap.org/search?q=${encodeURIComponent(address)}&format=json&limit=1`
  const res = await fetch(url, { headers: { 'Accept-Language': 'pl' } })
  const data = await res.json()
  if (data.length === 0) return null
  return [parseFloat(data[0].lat), parseFloat(data[0].lon)]
}

function RoutingControl({ restaurantPos, clientPos }) {
  const map = useMap()
  const routingRef = useRef(null)

  useEffect(() => {
    if (routingRef.current) return

    routingRef.current = L.Routing.control({
      waypoints: [
        L.latLng(restaurantPos[0], restaurantPos[1]),
        L.latLng(clientPos[0], clientPos[1]),
      ],
      routeWhileDragging: false,
      addWaypoints: false,
      draggableWaypoints: false,
      fitSelectedRoutes: true,
      showAlternatives: false,
      lineOptions: {
        styles: [{ color: '#2E4A7A', weight: 5, opacity: 0.8 }],
      },
      createMarker: (i, waypoint) => {
        const color = i === 0 ? 'blue' : 'red'
        const icon = new L.Icon({
          iconUrl: `https://raw.githubusercontent.com/pointhi/leaflet-color-markers/master/img/marker-icon-2x-${color}.png`,
          shadowUrl: 'https://cdnjs.cloudflare.com/ajax/libs/leaflet/1.9.4/images/marker-shadow.png',
          iconSize: [25, 41], iconAnchor: [12, 41], popupAnchor: [1, -34],
        })
        const label = i === 0 ? '🍕 RestaurantApp – Jurowiecka 19, Białystok' : '📍 Adres dostawy'
        return L.marker(waypoint.latLng, { icon }).bindPopup(label)
      },
    }).addTo(map)

    const container = routingRef.current.getContainer()
    if (container) container.style.display = 'none'

    return () => {
      if (routingRef.current) {
        map.removeControl(routingRef.current)
        routingRef.current = null
      }
    }
  }, [map, restaurantPos, clientPos])

  return null
}

function DeliveryMap({ clientAddress }) {
  const [restaurantPos, setRestaurantPos] = useState(null)
  const [clientPos, setClientPos] = useState(null)
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState('')

  useEffect(() => {
    async function loadPositions() {
      try {
        const [rPos, cPos] = await Promise.all([
          geocode(RESTAURANT_ADDRESS),
          geocode(clientAddress + ', Polska'),
        ])
        if (!rPos) throw new Error('Nie znaleziono adresu restauracji')
        if (!cPos) throw new Error('Nie znaleziono adresu dostawy')
        setRestaurantPos(rPos)
        setClientPos(cPos)
      } catch (e) {
        setError(e.message)
      } finally {
        setLoading(false)
      }
    }
    if (clientAddress) loadPositions()
  }, [clientAddress])

  if (loading) return (
    <div style={{ height: '200px', display: 'flex', alignItems: 'center', justifyContent: 'center', color: '#888', border: '1px solid #e0e0e0', borderRadius: '12px' }}>
      <p>⏳ Ładowanie mapy...</p>
    </div>
  )

  if (error) return (
    <div style={{ height: '80px', display: 'flex', alignItems: 'center', justifyContent: 'center', color: '#E24B4A', border: '1px solid #e0e0e0', borderRadius: '12px' }}>
      <p>⚠️ {error}</p>
    </div>
  )

  const center = [
    (restaurantPos[0] + clientPos[0]) / 2,
    (restaurantPos[1] + clientPos[1]) / 2,
  ]

  return (
    <div style={{ borderRadius: '12px', overflow: 'hidden', border: '1px solid #e0e0e0' }}>
      <div style={{ display: 'flex', gap: '24px', padding: '12px 20px', background: '#2E4A7A', color: 'white', flexWrap: 'wrap' }}>
        <span style={{ fontSize: '14px' }}>🍕 <strong>Jurowiecka 19, Białystok</strong></span>
        <span style={{ fontSize: '14px' }}>→ 📍 <strong>{clientAddress}</strong></span>
      </div>
      <MapContainer center={center} zoom={13} style={{ height: '360px', width: '100%' }} scrollWheelZoom={false}>
        <TileLayer
          attribution='&copy; <a href="https://www.openstreetmap.org/">OpenStreetMap</a>'
          url="https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png"
        />
        <RoutingControl restaurantPos={restaurantPos} clientPos={clientPos} />
      </MapContainer>
    </div>
  )
}

export default DeliveryMap
import useDirections from '../hooks/useDirections'
import { Box, Button, Paper, TextField, Typography } from '@mui/material'
import mapboxgl from 'mapbox-gl'
import { useEffect, useRef, useState } from 'react'
mapboxgl.accessToken = import.meta.env.VITE_MAPBOX_TOKEN

export default function MapView() {
    const mapContainer = useRef(null)
    const map = useRef(null)
    const [userLocation, setUserLocation] = useState(null)
    const [address, setAddress] = useState('')
    const {getRoute,distance,duration,loading,error} = useDirections(userLocation)

    //obtener ubicacion actual
    useEffect(()=>{
      navigator.geolocation.getCurrentPosition((position)=>{
        const {latitude,longitude} = position.coords
        setUserLocation([longitude,latitude])

        map.current = new mapboxgl.Map({
            container: mapContainer.current,
            style: "mapbox://styles/mapbox/streets-v11",
            center:[longitude, latitude],
            zoom: 13
        })
        map.current.on('load',() =>{
        console.log('mapa listo')
      })
        new mapboxgl.Marker()
          .setLngLat([longitude,latitude])
          .addTo(map.current)
      }) 
      
    },[])
    
    //Buscar Destino
    const handleSearch = async () =>{
      if(!address || !userLocation) return
      const response = await fetch (
          `https://api.mapbox.com/geocoding/v5/mapbox.places/${address}.json?proximity=${userLocation[0]},${userLocation[1]}&access_token=${mapboxgl.accessToken}`
      )
      const data = await response.json()

      if(!data.features || data.features.length === 0) return

     if(!map.current.isStyleLoaded()) return

      const destination = data.features[0].center
      const geometry = await getRoute(destination)
      if(!geometry)return
      if(map.current.getSource('route')){
        map.current.getSource('route').setData(geometry)
        console.log('Routes',data.routes)
      }else {
        map.current.addLayer ({
          id: 'route',
          type: 'line',
          source: {
            type: 'geojson',
            data: geometry
          },
          paint: {
            'line-color':'#1976d2',
            'line-width': 5
          }
        })
      }

    }
    
    return(
      <>
      <Paper
       elevation={4}
       sx={{
        position:'absolute',
        top:20,
        left: 20,
        zIndex: 1,
        p:3,
        width: 320
       }}
      >
        <Typography variant='h6' gutterBottom>
          {loading ? 'calculando...':'calcular'}
        </Typography>
        <TextField 
        label='Direccion de destino'
        value={address}
        onChange={(e) => setAddress(e.target.value)}
        fullWidth
        size='small'
        sx={{mb:2}}
        />
        <Button variant='contained'
          fullWidth
          onClick={handleSearch}
        >
         Calcular
        </Button>

        {distance && (
          <Box 
           mt={2}>
            <Typography>
              📏 Distancia: {distance} km
            </Typography>
            <Typography>
              ⏱ Duración: {duration} min
            </Typography>
          </Box>
        )}
      </Paper>
       <div
        ref ={mapContainer}
        style={{width: '100%',height:'100vh'}}
       />    
      </>       
    )
}
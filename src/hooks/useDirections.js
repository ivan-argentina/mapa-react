import { useState } from "react"

export default function useDirections(userLocation){
    
    const [distance, setDistance] = useState(null)
    const [duration, setDuration] = useState(null)
    const [loading, setLoading] = useState(false)
    const [error, setError] = useState(null)

    //calcular ruta
    const getRoute = async(destination) =>{
      if(!userLocation) return

      try{
        const response = await fetch(
         `https://api.mapbox.com/directions/v5/mapbox/driving/${userLocation[0]},${userLocation[1]};${destination[0]},${destination[1]}?geometries=geojson&access_token=${mapboxgl.accessToken}`
        )
        const data = await response.json() 
        if(!data.routes || data.routes.length === 0) {
            throw new Error('No se puedo calcular la ruta')
        }
         
        const routeData = data.routes[0]
        //Guardar distancia y duracion
        setDistance((routeData.distance / 1000).toFixed(2))
        setDuration((routeData.duration / 60).toFixed(0))
        return routeData.geometry
        }catch (err){
          setError(err.message)
        }finally{
            setLoading(false)
        }
    }
    return {
        getRoute,
        distance,
        duration,
        loading,
        error
    }

}


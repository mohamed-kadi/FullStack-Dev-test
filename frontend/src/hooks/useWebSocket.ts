import { useEffect, useRef, useState } from 'react'
import { Asset } from '../types'

interface WebSocketMessage {
  type: 'initial' | 'update' | 'pong'
  data: Asset[]
  message?: string
}

export function useWebSocket() {
  const [assets, setAssets] = useState<Asset[]>([])
  const [isConnected, setIsConnected] = useState(false)
  const [error, setError] = useState<string | null>(null)
  const wsRef = useRef<WebSocket | null>(null)
  const reconnectTimeoutRef = useRef<number | null>(null)
  const retryAttemptRef = useRef(0) 
  
  useEffect(() => {
    const connect = () => {
      // Clean up existing connection if any
      if (wsRef.current) {
        wsRef.current.close()
      }
      // Use the proxy URL or direct connection
      const wsUrl = import.meta.env.DEV 
        ? 'ws://localhost:8000/ws' 
        : `${window.location.protocol === 'https:' ? 'wss:' : 'ws:'}//${window.location.host}/ws`
      
      const ws = new WebSocket(wsUrl)
      wsRef.current = ws 

      ws.onopen = () => {
        setIsConnected(true)
        // clear any previous error 
        setError(null)    
        retryAttemptRef.current = 0
        console.log('WebSocket connected')
      }

      ws.onmessage = (event) => {
        try {
          const message: WebSocketMessage = JSON.parse(event.data)
          
          if (message.type === 'initial' || message.type === 'update') {
            setAssets(message.data)
          }
        } catch (error) {
          console.error('Error parsing WebSocket message:', error)
          setError('Received malformed data from server.')
        }
      }

      ws.onerror = (error) => {
        console.error('WebSocket error:', error)
        setIsConnected(false)
        setError('WebSocket encountered an error. Trying to reconnect... ')
      }

      ws.onclose = () => {
        setIsConnected(false)

        const attempt = retryAttemptRef.current
        // Exponential backoff with a max delay of 30 seconds
        const delay = Math.min(1000 * 2 ** attempt, 30000) 
        retryAttemptRef.current += 1
        
        setError(`WebSocket disconnected. Attempting to reconnect in ${delay / 1000} seconds...`)
        console.log(`WebSocket disconnected, reconnecting in ${delay}ms (attempt ${attempt + 1})`)
        
        reconnectTimeoutRef.current = window.setTimeout(() => {
          connect()
        }, delay)
      }

    }

    connect()

    return () => {
      if (reconnectTimeoutRef.current !== null ) {
        window.clearTimeout(reconnectTimeoutRef.current)
      }
      if (wsRef.current) {
        wsRef.current.close()
      }
    }
  }, [])

  const sendMessage = (message: string) => {
    if (wsRef.current?.readyState === WebSocket.OPEN) {
      wsRef.current.send(message)
    }
  }

  return { assets, isConnected, error, sendMessage }
}


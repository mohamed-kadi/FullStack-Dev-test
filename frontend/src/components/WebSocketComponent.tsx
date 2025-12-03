import { useWebSocket } from '../hooks/useWebSocket'
import { Asset } from '../types'
import { AssetTable } from './AssetTable'


export function WebSocketComponent({ initialAssets }: { initialAssets: Asset[] }) {
     //console.log('🔵 WebSocketComponent rendered')
    const { assets, isConnected, error } = useWebSocket()

    const displayAssets = assets.length > 0 ? assets : initialAssets

    return (
            <AssetTable
        assets={displayAssets}
        isConnected={isConnected}
        connectionType="websocket"
        error={error}
      />
    )
  }
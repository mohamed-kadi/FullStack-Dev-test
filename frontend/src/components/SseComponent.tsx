import { useServerSentEvents } from '../hooks/useServerSentEvents'  
import { Asset } from '../types'
import { AssetTable } from './AssetTable'   



export function SseComponent({ initialAssets }: { initialAssets: Asset[] }) {
    //console.log('🟢 SseComponent rendered')
    const { assets, isConnected } = useServerSentEvents()

    const displayAssets = assets.length > 0 ? assets : initialAssets

    return (
      <AssetTable
        assets={displayAssets}
        isConnected={isConnected}
        connectionType="sse" />
    )
  } 
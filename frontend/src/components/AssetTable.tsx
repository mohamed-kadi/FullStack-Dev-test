import { useEffect, useRef, useState } from 'react'
import { Asset } from '../types'
import './AssetTable.css'
import { findChangedAssetIds } from '../utils/findChangedAssetIds'

interface AssetTableProps {
  assets: Asset[]
  isConnected: boolean
  connectionType: 'websocket' | 'sse'
  error?: string | null
}

export function AssetTable({ assets, isConnected, connectionType, error }: AssetTableProps) {
  
  const [changedAssetIds, setChangedAssetIds] = useState<string[]>([])
  const prevAssetsRef = useRef<Asset[] | null>(null)

  useEffect(() => {
    const prevAssets = prevAssetsRef.current
    const changedIds = findChangedAssetIds(prevAssets, assets)

    prevAssetsRef.current = assets

    if (changedIds.length === 0) return

    setChangedAssetIds(changedIds)
    const timeout = setTimeout(() => {
      setChangedAssetIds([])
    }, 3000)

    return () => clearTimeout(timeout)
  }, [assets])

  const formatDate = (dateString: string) => {
    const date = new Date(dateString)
    return date.toLocaleString('en-US', {
      year: 'numeric',
      month: 'short',
      day: 'numeric',
      hour: '2-digit',
      minute: '2-digit',
      second: '2-digit',
    })
  }

  const getTypeBadgeClass = (type: string) => {
    return type === 'glb' ? 'badge-glb' : 'badge-gltf'
  }

  return (
    <div className="asset-table-container">
      <div className="connection-status">
        <div className={`status-indicator ${isConnected ? 'connected' : 'disconnected'}`}>
          <span className="status-dot"></span>
          <span>{isConnected ? 'Connected' : 'Disconnected'}</span>
          <span className="connection-type">({connectionType.toUpperCase()})</span>
        </div>
        {error && <div className="error-message">{error}</div>}
      </div>
      
      <div className="table-wrapper">
        <table className="asset-table">
          <thead>
            <tr>
              <th>ID</th>
              <th>Name</th>
              <th>Type</th>
              <th>Last Modified</th>
            </tr>
          </thead>
          <tbody>
            {assets.length === 0 ? (
              <tr>
                <td colSpan={4} className="empty-state">
                  Loading assets...
                </td>
              </tr>
            ) : (
              assets.map((asset) => (
                <tr key={asset.id} className={`asset-row" ${changedAssetIds.includes(asset.id) ? 'asset-row-update' : ''}`}>
                  <td className="asset-id">{asset.id.substring(0, 8)}...</td>
                  <td className="asset-name">{asset.name}</td>
                  <td>
                    <span className={`type-badge ${getTypeBadgeClass(asset.type)}`}>
                      {asset.type.toUpperCase()}
                    </span>
                  </td>
                  <td className="asset-date">{formatDate(asset.last_modified)}</td>
                </tr>
              ))
            )}
          </tbody>
        </table>
      </div>
      
      <div className="table-footer">
        <p>Total Assets: {assets.length}</p>
        <p className="update-info">
          Assets update every 10 seconds automatically
        </p>
      </div>
    </div>
  )
}


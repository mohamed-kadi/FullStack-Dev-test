import { Asset } from '../types';

export function findChangedAssetIds(prevAssets: Asset[] | null, currentAssets: Asset[]): string[] {
    if (!prevAssets) return [] // No previous assetsd to compare 

    const changedIds: string[] = [];

    for (let i = 0; i < currentAssets.length; i++) {
        const currentAsset = currentAssets[i];

        let matchingPrevAsset: Asset | null = null;


        for (let j = 0 ; j < prevAssets.length; j++) {
            if (prevAssets[j].id === currentAsset.id) {
                matchingPrevAsset = prevAssets[j];
                break;
            }
        }

        if (!matchingPrevAsset ) {
            changedIds.push(currentAsset.id);
            continue;
        }

        const nameChanged = matchingPrevAsset.name !== currentAsset.name;
        const typeChanged = matchingPrevAsset.type !== currentAsset.type;
        const timeChanged = matchingPrevAsset.last_modified !== currentAsset.last_modified;
        if (nameChanged || typeChanged || timeChanged) {

            changedIds.push(currentAsset.id);
        
        }
    }
    return changedIds;
    
    
}
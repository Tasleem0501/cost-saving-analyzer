import type { Asset, WorkOrder } from '@/types'

/**
 * Load and parse CSV files
 */
export async function loadCSV(filename: string): Promise<string> {
  const response = await fetch(`/data/${filename}`)
  if (!response.ok) {
    throw new Error(`Failed to load ${filename}`)
  }
  return await response.text()
}

/**
 * Parse CSV text into array of objects
 */
export function parseCSV(csvText: string): Record<string, string>[] {
  const lines = csvText.trim().split('\n')
  const headers = lines[0].split(',').map(h => h.trim())
  
  const data = []
  for (let i = 1; i < lines.length; i++) {
    const values = lines[i].split(',').map(v => v.trim())
    const row: Record<string, string> = {}
    
    headers.forEach((header, index) => {
      row[header] = values[index] || ''
    })
    
    data.push(row)
  }
  
  return data
}

/**
 * Load and parse work orders from CSV
 */
export async function loadWorkOrders(): Promise<WorkOrder[]> {
  const csvText = await loadCSV('osig_work_orders.csv')
  const rawData = parseCSV(csvText)
  
  return rawData.map(row => ({
    id: row.id || row.ID || row.work_order_id || row.WorkOrderID || '',
    assetId: row.asset_id || row.AssetID || row.asset || '',
    type: (row.type || row.Type || row.maintenance_type || 'reactive').toLowerCase() as 'preventive' | 'reactive',
    cost: parseFloat(row.cost || row.Cost || row.total_cost || '0'),
    date: row.date || row.Date || row.completion_date || '',
    description: row.description || row.Description || row.work_description || '',
    location: row.location || row.Location || row.school || row.School || ''
  }))
}

/**
 * Load and parse assets from CSV
 */
export async function loadAssets(): Promise<Asset[]> {
  const csvText = await loadCSV('orig_assets.csv')
  const rawData = parseCSV(csvText)
  
  return rawData.map(row => ({
    id: row.id || row.ID || row.asset_id || row.AssetID || '',
    name: row.name || row.Name || row.asset_name || '',
    type: row.type || row.Type || row.asset_type || '',
    location: row.location || row.Location || row.school || row.School || '',
    installDate: row.install_date || row.InstallDate || row.installation_date || '',
    lastMaintenance: row.last_maintenance || row.LastMaintenance || row.last_service
  }))
}
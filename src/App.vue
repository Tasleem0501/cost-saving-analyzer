<script setup lang="ts">
import { ref, computed, onMounted } from 'vue'
import type { WorkOrder, Asset } from '@/types'
import { calculateTotalCosts, calculateCostsByLocation, formatCurrency } from '@/utils/calculations'
import { loadWorkOrders, loadAssets } from '@/utils/csvLoader'

const workOrders = ref<WorkOrder[]>([])
const assets = ref<Asset[]>([])
const loading = ref(true)
const error = ref<string | null>(null)

// Load data when component mounts
onMounted(async () => {
  try {
    loading.value = true
    
    // Load both CSV files
    const [ordersData, assetsData] = await Promise.all([
      loadWorkOrders(),
      loadAssets()
    ])
    
    workOrders.value = ordersData
    assets.value = assetsData
    
    console.log('✅ Loaded work orders:', ordersData.length)
    console.log('✅ Loaded assets:', assetsData.length)
    
  } catch (err) {
    error.value = err instanceof Error ? err.message : 'Failed to load data'
    console.error('❌ Error loading data:', err)
  } finally {
    loading.value = false
  }
})

const totalCosts = computed(() => calculateTotalCosts(workOrders.value))
const costsByLocation = computed(() => calculateCostsByLocation(workOrders.value))

const savingsPercentage = computed(() => {
  const total = totalCosts.value.total
  if (total === 0) return 0
  const potentialSavings = totalCosts.value.reactive * 0.65
  return ((potentialSavings / total) * 100).toFixed(1)
})
</script>

<template>
  <div id="app">
    <header>
      <h1>💰 Cost Saving Analyzer</h1>
      <p>K-12 Schools Maintenance Cost Analysis Dashboard</p>
    </header>
    
    <main>
      <!-- Loading State -->
      <div v-if="loading" class="loading">
        <div class="spinner"></div>
        <p>Loading CSV data...</p>
      </div>

      <!-- Error State -->
      <div v-else-if="error" class="error-box">
        <h2>❌ Error Loading Data</h2>
        <p>{{ error }}</p>
        <p class="hint">Check browser console (F12) for details</p>
        <p class="hint">Make sure CSV files are in <code>public/data/</code> folder</p>
      </div>

      <!-- Dashboard (when data loaded) -->
      <div v-else>
        <!-- Summary Cards -->
        <div class="cost-cards">
          <div class="card preventive">
            <div class="card-icon">🔧</div>
            <h3>Preventive Maintenance</h3>
            <p class="cost">{{ formatCurrency(totalCosts.preventive) }}</p>
            <span class="label">Scheduled & Proactive</span>
          </div>
          
          <div class="card reactive">
            <div class="card-icon">🚨</div>
            <h3>Reactive Maintenance</h3>
            <p class="cost">{{ formatCurrency(totalCosts.reactive) }}</p>
            <span class="label">Emergency & Repairs</span>
          </div>
          
          <div class="card total">
            <div class="card-icon">📊</div>
            <h3>Total Maintenance Cost</h3>
            <p class="cost">{{ formatCurrency(totalCosts.total) }}</p>
            <span class="label">Combined Spending</span>
          </div>

          <div class="card savings">
            <div class="card-icon">💡</div>
            <h3>Potential Savings</h3>
            <p class="cost">{{ savingsPercentage }}%</p>
            <span class="label">With More Preventive Care</span>
          </div>
        </div>

        <!-- Cost by Location -->
        <div class="section">
          <h2>📍 Costs by School Location</h2>
          <div class="location-grid">
            <div v-for="(costs, location) in costsByLocation" :key="location" class="location-card">
              <h3>{{ location }}</h3>
              <div class="cost-breakdown">
                <div class="breakdown-item">
                  <span class="label">Preventive:</span>
                  <span class="value">{{ formatCurrency(costs.preventive) }}</span>
                </div>
                <div class="breakdown-item">
                  <span class="label">Reactive:</span>
                  <span class="value reactive-text">{{ formatCurrency(costs.reactive) }}</span>
                </div>
                <div class="breakdown-item total-item">
                  <span class="label">Total:</span>
                  <span class="value">{{ formatCurrency(costs.total) }}</span>
                </div>
              </div>
            </div>
          </div>
        </div>

        <!-- Work Orders Table -->
        <div class="section">
          <h2>📋 Recent Work Orders ({{ workOrders.length }} total)</h2>
          <div class="table-container">
            <table>
              <thead>
                <tr>
                  <th>Date</th>
                  <th>Type</th>
                  <th>Location</th>
                 
                  <th>Cost</th>
                </tr>
              </thead>
              <tbody>
               <tr v-for="order in workOrders" :key="order.id">
                  <td>{{ new Date(order.date).toLocaleDateString() }}</td>
                  <td>
                    <span :class="['badge', order.type]">
                      {{ order.type === 'preventive' ? '🔧 Preventive' : '🚨 Reactive' }}
                    </span>
                  </td>
                  <td>{{ order.location }}</td>
                  
                  <td class="cost-cell">{{ formatCurrency(order.cost) }}</td>
                </tr>
              </tbody>
            </table>
          </div>
        
        </div>

        <!-- Insights -->
        <div class="section insights">
          <h2>💡 Key Insights</h2>
          <div class="insights-grid">
            <div class="insight-card">
              <h3>Cost Ratio</h3>
              <p>For every $1 spent on preventive maintenance, you're spending 
                <strong>${(totalCosts.reactive / totalCosts.preventive).toFixed(2)}</strong> 
                on reactive repairs.</p>
            </div>
            <div class="insight-card">
              <h3>Recommendation</h3>
              <p>Increasing preventive maintenance by 20% could reduce reactive costs by up to 65%, 
                saving approximately <strong>{{ formatCurrency(totalCosts.reactive * 0.65) }}</strong> annually.</p>
            </div>
            <div class="insight-card">
              <h3>Data Summary</h3>
              <p>Analyzing <strong>{{ workOrders.length }} work orders</strong> across 
                <strong>{{ Object.keys(costsByLocation).length }} locations</strong> 
                with <strong>{{ assets.length }} assets</strong> tracked.</p>
            </div>
          </div>
        </div>
      </div>
    </main>

    <footer>
      <p>Inspired by HelixIntel Predict & Prevent Engine | 
        <span v-if="!loading && !error">{{ workOrders.length }} work orders loaded from CSV</span>
      </p>
    </footer>
  </div>
</template>

<style scoped>
/* Loading State */
.loading {
  text-align: center;
  padding: 4rem 2rem;
}

.spinner {
  border: 4px solid #f3f3f3;
  border-top: 4px solid #667eea;
  border-radius: 50%;
  width: 50px;
  height: 50px;
  animation: spin 1s linear infinite;
  margin: 0 auto 1rem;
}

@keyframes spin {
  0% { transform: rotate(0deg); }
  100% { transform: rotate(360deg); }
}

/* Error State */
.error-box {
  background: #fff3cd;
  border: 2px solid #ffc107;
  border-radius: 12px;
  padding: 3rem;
  text-align: center;
  max-width: 600px;
  margin: 2rem auto;
}

.error-box h2 {
  color: #856404;
  margin-bottom: 1rem;
}

.hint {
  margin-top: 1rem;
  font-size: 0.875rem;
  color: #666;
}

code {
  background: #f8f9fa;
  padding: 0.25rem 0.5rem;
  border-radius: 4px;
  font-family: 'Courier New', monospace;
  color: #e83e8c;
}

/* Header */
header {
  background: linear-gradient(135deg, #667eea 0%, #764ba2 100%);
  color: white;
  padding: 2.5rem 2rem;
  text-align: center;
  box-shadow: 0 4px 12px rgba(0,0,0,0.15);
}

h1 {
  margin: 0;
  font-size: 2.5rem;
  font-weight: 700;
}

header p {
  margin-top: 0.5rem;
  opacity: 0.95;
  font-size: 1.1rem;
}

/* Main Content */
main {
  max-width: 1400px;
  margin: 0 auto;
  padding: 2rem;
}

/* Summary Cards */
.cost-cards {
  display: grid;
  grid-template-columns: repeat(auto-fit, minmax(280px, 1fr));
  gap: 1.5rem;
  margin-bottom: 3rem;
}

.card {
  background: white;
  padding: 2rem;
  border-radius: 12px;
  box-shadow: 0 4px 12px rgba(0,0,0,0.08);
  transition: transform 0.2s, box-shadow 0.2s;
  border-left: 4px solid;
}

.card:hover {
  transform: translateY(-4px);
  box-shadow: 0 8px 20px rgba(0,0,0,0.12);
}

.card.preventive { border-left-color: #42b983; }
.card.reactive { border-left-color: #e74c3c; }
.card.total { border-left-color: #3498db; }
.card.savings { border-left-color: #f39c12; }

.card-icon {
  font-size: 2.5rem;
  margin-bottom: 0.5rem;
}

.card h3 {
  font-size: 1rem;
  color: #666;
  margin: 0.5rem 0;
  font-weight: 500;
}

.cost {
  font-size: 2.5rem;
  font-weight: 700;
  margin: 0.5rem 0;
  color: #2c3e50;
}

.label {
  font-size: 0.875rem;
  color: #999;
}

/* Sections */
.section {
  background: white;
  padding: 2rem;
  border-radius: 12px;
  box-shadow: 0 4px 12px rgba(0,0,0,0.08);
  margin-bottom: 2rem;
}

.section h2 {
  margin: 0 0 1.5rem 0;
  color: #2c3e50;
  font-size: 1.75rem;
}

/* Location Grid */
.location-grid {
  display: grid;
  grid-template-columns: repeat(auto-fit, minmax(300px, 1fr));
  gap: 1.5rem;
}

.location-card {
  background: #f8f9fa;
  padding: 1.5rem;
  border-radius: 8px;
  border: 2px solid #e9ecef;
}

.location-card h3 {
  margin: 0 0 1rem 0;
  color: #495057;
  font-size: 1.25rem;
}

.cost-breakdown {
  display: flex;
  flex-direction: column;
  gap: 0.75rem;
}

.breakdown-item {
  display: flex;
  justify-content: space-between;
  padding: 0.5rem 0;
  border-bottom: 1px solid #dee2e6;
}

.breakdown-item.total-item {
  border-bottom: none;
  font-weight: 600;
  padding-top: 0.75rem;
  border-top: 2px solid #495057;
}

.reactive-text {
  color: #e74c3c;
  font-weight: 600;
}

/* Table */
.table-container {
  overflow-x: auto;
}

table {
  width: 100%;
  border-collapse: collapse;
  margin-top: 1rem;
}

th, td {
  padding: 1rem;
  text-align: left;
  border-bottom: 1px solid #e9ecef;
}

th {
  background: #f8f9fa;
  font-weight: 600;
  color: #495057;
  font-size: 0.875rem;
  text-transform: uppercase;
  letter-spacing: 0.5px;
}

tbody tr:hover {
  background: #f8f9fa;
}

.badge {
  padding: 0.375rem 0.75rem;
  border-radius: 20px;
  font-size: 0.875rem;
  font-weight: 500;
  display: inline-block;
  white-space: nowrap;
}

.badge.preventive {
  background: #d4edda;
  color: #155724;
}

.badge.reactive {
  background: #f8d7da;
  color: #721c24;
}

.cost-cell {
  font-weight: 600;
  color: #2c3e50;
}

.table-note {
  margin-top: 1rem;
  text-align: center;
  color: #6c757d;
  font-size: 0.875rem;
  font-style: italic;
}

/* Insights */
.insights {
  background: linear-gradient(135deg, #f5f7fa 0%, #c3cfe2 100%);
}

.insights-grid {
  display: grid;
  grid-template-columns: repeat(auto-fit, minmax(300px, 1fr));
  gap: 1.5rem;
}

.insight-card {
  background: white;
  padding: 1.5rem;
  border-radius: 8px;
  box-shadow: 0 2px 8px rgba(0,0,0,0.08);
}

.insight-card h3 {
  margin: 0 0 1rem 0;
  color: #667eea;
  font-size: 1.25rem;
}

.insight-card p {
  margin: 0;
  line-height: 1.6;
  color: #495057;
}

.insight-card strong {
  color: #667eea;
}

/* Footer */
footer {
  text-align: center;
  padding: 2rem;
  color: #6c757d;
  font-size: 0.875rem;
}

/* Responsive */
@media (max-width: 768px) {
  h1 {
    font-size: 2rem;
  }
  
  .cost-cards {
    grid-template-columns: 1fr;
  }
  
  .location-grid {
    grid-template-columns: 1fr;
  }
  
  .insights-grid {
    grid-template-columns: 1fr;
  }
}
</style>
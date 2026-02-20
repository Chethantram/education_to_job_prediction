import { } from 'lucide-react'

export default function StatCard({
  label,
  value,
  change,
  icon: Icon,
  trend,
}) {
  return (
    <div className="bg-card rounded-lg border border-border p-6">
      <div className="flex items-start justify-between mb-4">
        <p className="text-sm font-medium text-muted-foreground uppercase">
          {label}
        </p>
        <div className="p-2 bg-blue-50 rounded-lg">
          <Icon className="h-5 w-5 text-primary" />
        </div>
      </div>
      <p className="text-3xl font-bold text-foreground mb-2">{value}</p>
      {change && (
        <p
          className={`text-sm font-medium ${
            trend === 'up' ? 'text-green-600' : 'text-red-600'
          }`}
        >
          {trend === 'up' ? '+' : ''}
          {change}
        </p>
      )}
    </div>
  )
}

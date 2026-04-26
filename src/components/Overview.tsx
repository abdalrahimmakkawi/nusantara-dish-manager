// ============================================
// OVERVIEW COMPONENT
// ============================================
// This component displays a dashboard overview with statistics:
// - Total number of dishes
// - Total inventory value (in IDR)
// - Average dish price
// - Category distribution
// Uses StatCard and GlowCard for visual display.
// TO MODIFY: Add more statistics or change the layout

import React from 'react';
import { ShoppingBag, TrendingUp, Users, Target, ArrowUpRight, ArrowDownRight, ChefHat } from 'lucide-react';
import { Dish, DishCategory, DISH_CATEGORY_LABELS } from '../types';
import { StatCard } from './StatCard';
import { GlowCard } from './GlowCard';
import { Card, CardHeader, CardTitle, CardContent } from './ui/card';
import { Avatar, AvatarImage, AvatarFallback } from './ui/avatar';
import { ScrollArea } from './ui/scroll-area';

// ============================================
// OVERVIEW PROPS
// ============================================
// dishes: Array of dishes to calculate statistics from
interface OverviewProps {
  dishes: Dish[];
}

export function Overview({ dishes }: OverviewProps) {
  // ============================================
  // STATISTICS CALCULATIONS
  // ============================================
  // totalDishes: Count of all dishes
  // totalValue: Sum of all dish prices (in IDR)
  // avgPrice: Average price per dish
  // categoryCounts: Count of dishes per category
  // TO MODIFY: Add more statistics (e.g., most expensive, newest)
  const categoryCounts = dishes.reduce((acc, dish) => {
    acc[dish.category] = (acc[dish.category] || 0) + 1;
    return acc;
  }, {} as Record<string, number>);

  const totalValue = dishes.reduce((acc, dish) => acc + dish.price, 0);

  return (
    <div className="space-y-8 pb-12">
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
        <StatCard
          title="Total Dishes"
          value={dishes.length}
          change={12}
          changeDescription="last month"
          icon={<ShoppingBag className="h-4 w-4 text-blue-600" />}
        />
        <StatCard
          title="Inventory Value"
          value={totalValue}
          prefix="Rp "
          change={8}
          changeDescription="last week"
          icon={<TrendingUp className="h-4 w-4 text-green-600" />}
        />
        <StatCard
          title="Dish Categories"
          value={Object.keys(categoryCounts).length}
          change={0}
          changeDescription="stable"
          icon={<Target className="h-4 w-4 text-purple-600" />}
        />
        <StatCard
          title="Avg Dish Price"
          value={dishes.length ? totalValue / dishes.length : 0}
          prefix="Rp "
          change={-2}
          changeDescription="market adjustment"
          icon={<Users className="h-4 w-4 text-orange-600" />}
        />
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        <div className="lg:col-span-2 space-y-6">
          <Card>
            <CardHeader className="border-b">
              <CardTitle>Category Distribution</CardTitle>
            </CardHeader>
            <CardContent className="pt-8">
              <div className="flex flex-wrap gap-8 items-end h-[240px] px-4">
                {Object.values(DishCategory).map((cat) => {
                  const count = categoryCounts[cat] || 0;
                  const height = dishes.length ? (count / dishes.length) * 100 : 0;
                  return (
                    <div key={cat} className="flex-1 flex flex-col items-center gap-3 h-full justify-end group">
                      <div className="relative w-full">
                        <div 
                          className="absolute bottom-0 w-full bg-primary/10 border-t-2 border-primary rounded-t-lg transition-all duration-500 hover:bg-primary/20"
                          style={{ height: `${Math.max(height, 5)}%` }}
                        >
                           <div className="absolute -top-7 left-1/2 -translate-x-1/2 opacity-0 group-hover:opacity-100 transition-opacity bg-primary text-white text-[10px] font-bold px-2 py-0.5 rounded shadow-lg">
                            {count}
                          </div>
                        </div>
                      </div>
                      <span className="text-[10px] font-bold text-muted-foreground uppercase tracking-tighter text-center max-w-[60px] truncate">
                        {DISH_CATEGORY_LABELS[cat]?.split(' ')[0] || cat}
                      </span>
                    </div>
                  );
                })}
              </div>
            </CardContent>
          </Card>
          
          <div className="bg-white border border-border rounded-2xl p-8 flex items-center justify-between shadow-sm relative overflow-hidden group">
            <div className="absolute top-0 right-0 p-8 opacity-5 group-hover:opacity-10 transition-opacity">
               <ChefHat className="w-32 h-32 text-primary" />
            </div>
            <div className="relative z-10">
              <h3 className="text-xl font-bold mb-2">Recipe Optimization</h3>
              <p className="text-muted-foreground max-w-md">Our AI analyzed your ingredient list. 4 dishes could benefit from cost-effective alternatives without compromising taste.</p>
              <button className="mt-4 px-6 py-2 bg-primary text-white text-sm font-semibold rounded-lg hover:bg-primary/90 transition-all flex items-center gap-2">
                View Recommendations <ArrowUpRight className="w-4 h-4" />
              </button>
            </div>
          </div>
        </div>

        <div className="space-y-6">
          <GlowCard glowColor="purple" customSize width="100%" height="auto" className="!aspect-auto p-6 flex flex-col items-center text-center">
            <div className="w-16 h-16 bg-white/20 rounded-2xl flex items-center justify-center mb-4">
              <ChefHat className="w-8 h-8 text-white" />
            </div>
            <h3 className="text-xl font-bold text-white mb-2">System Active</h3>
            <p className="text-white/70 text-sm mb-6 leading-relaxed">
              Real-time monitoring of all culinary assets is currently operational. No anomalies detected in current schema.
            </p>
            <div className="w-full bg-white/10 rounded-xl p-4 flex items-center justify-between text-white">
               <div className="text-left">
                  <div className="text-[10px] uppercase font-bold text-white/50">Status</div>
                  <div className="text-sm font-bold">Synchronized</div>
               </div>
               <div className="flex h-3 w-3 relative">
                  <span className="animate-ping absolute inline-flex h-full w-full rounded-full bg-green-400 opacity-75" />
                  <span className="relative inline-flex rounded-full h-3 w-3 bg-green-400" />
               </div>
            </div>
          </GlowCard>

          <Card className="flex-1">
             <CardHeader className="border-b">
                <CardTitle className="text-base flex items-center gap-2">
                   <Users className="w-4 h-4 text-primary" /> 
                   Collaborators
                </CardTitle>
             </CardHeader>
             <CardContent className="pt-6">
                <ScrollArea className="h-[220px]">
                   <div className="space-y-4">
                     {[
                       { name: 'Abdalrahim M.', role: 'Owner', status: 'Online' },
                       { name: 'System AI', role: 'Optimizer', status: 'Active' },
                       { name: 'Database', role: 'Storage', status: 'Synced' },
                     ].map((user, i) => (
                        <div key={i} className="flex items-center gap-3 p-2 rounded-xl hover:bg-slate-50 transition-colors">
                           <Avatar className="h-9 w-9">
                              <AvatarFallback className="bg-primary/10 text-primary text-xs">{user.name.split(' ').map(n => n[0]).join('')}</AvatarFallback>
                           </Avatar>
                           <div className="flex-1 min-w-0">
                              <p className="text-sm font-bold truncate">{user.name}</p>
                              <p className="text-[10px] text-muted-foreground uppercase font-bold">{user.role}</p>
                           </div>
                           <div className="flex items-center gap-1.5">
                              <div className="w-1.5 h-1.5 rounded-full bg-green-500" />
                              <span className="text-[10px] font-bold text-muted-foreground">{user.status}</span>
                           </div>
                        </div>
                     ))}
                   </div>
                </ScrollArea>
             </CardContent>
          </Card>
        </div>
      </div>
    </div>
  );
}

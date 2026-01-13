import { useState } from 'react';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { Dialog, DialogContent, DialogDescription, DialogHeader, DialogTitle, DialogTrigger } from '@/components/ui/dialog';
import { Label } from '@/components/ui/label';
import { Textarea } from '@/components/ui/textarea';
import { sampleCalendarEvents } from '@/lib/settingsData';
import { sampleProducts, sampleWarranties, sampleAMCs } from '@/lib/data';
import { CalendarEvent } from '@/types';
import { 
  Calendar as CalendarIcon, 
  Plus, 
  ChevronLeft, 
  ChevronRight,
  Shield,
  Wrench,
  Clock,
  RefreshCw,
  Eye,
  Edit,
  Trash2
} from 'lucide-react';

const eventTypeColors = {
  warranty: 'bg-red-100 text-red-800 dark:bg-red-900/30 dark:text-red-400',
  amc: 'bg-blue-100 text-blue-800 dark:bg-blue-900/30 dark:text-blue-400',
  service: 'bg-green-100 text-green-800 dark:bg-green-900/30 dark:text-green-400',
  maintenance: 'bg-purple-100 text-purple-800 dark:bg-purple-900/30 dark:text-purple-400',
};

const eventTypeIcons = {
  warranty: Shield,
  amc: RefreshCw,
  service: Wrench,
  maintenance: Clock,
};

export function Calendar() {
  const [events, setEvents] = useState(sampleCalendarEvents);
  const [currentDate, setCurrentDate] = useState(new Date());
  const [selectedView, setSelectedView] = useState<'month' | 'week' | 'list'>('month');
  const [isAddDialogOpen, setIsAddDialogOpen] = useState(false);
  const [selectedEvent, setSelectedEvent] = useState<CalendarEvent | null>(null);

  const getProductName = (productId?: string) => {
    if (!productId) return 'Unknown Product';
    const product = sampleProducts.find(p => p.id === productId);
    return product?.name || 'Unknown Product';
  };

  // Generate calendar events from warranties, AMCs, and service schedules
  const generateAutomaticEvents = () => {
    const autoEvents: CalendarEvent[] = [];

    // Warranty expiration events
    sampleWarranties.forEach(warranty => {
      if (warranty.status === 'active' || warranty.status === 'expiring') {
        autoEvents.push({
          id: `warranty-${warranty.id}`,
          title: `${getProductName(warranty.productId)} Warranty Expires`,
          date: warranty.endDate,
          type: 'warranty',
          productId: warranty.productId,
          description: `Warranty from ${warranty.provider} expires`,
        });
      }
    });

    // AMC renewal events
    sampleAMCs.forEach(amc => {
      autoEvents.push({
        id: `amc-${amc.id}`,
        title: `${getProductName(amc.productId)} AMC Renewal`,
        date: amc.endDate,
        type: 'amc',
        productId: amc.productId,
        description: `AMC renewal with ${amc.provider}`,
      });
    });

    return autoEvents;
  };

  const allEvents = [...events, ...generateAutomaticEvents()];

  const getDaysInMonth = (date: Date) => {
    return new Date(date.getFullYear(), date.getMonth() + 1, 0).getDate();
  };

  const getFirstDayOfMonth = (date: Date) => {
    return new Date(date.getFullYear(), date.getMonth(), 1).getDay();
  };

  const getEventsForDate = (date: Date) => {
    const dateString = date.toISOString().split('T')[0];
    return allEvents.filter(event => event.date === dateString);
  };

  const getEventsForMonth = (date: Date) => {
    const year = date.getFullYear();
    const month = date.getMonth();
    return allEvents.filter(event => {
      const eventDate = new Date(event.date);
      return eventDate.getFullYear() === year && eventDate.getMonth() === month;
    });
  };

  const navigateMonth = (direction: 'prev' | 'next') => {
    setCurrentDate(prev => {
      const newDate = new Date(prev);
      if (direction === 'prev') {
        newDate.setMonth(newDate.getMonth() - 1);
      } else {
        newDate.setMonth(newDate.getMonth() + 1);
      }
      return newDate;
    });
  };

  const handleAddEvent = (event: React.FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    const formData = new FormData(event.currentTarget);
    
    const newEvent: CalendarEvent = {
      id: Date.now().toString(),
      title: formData.get('title') as string,
      date: formData.get('date') as string,
      type: formData.get('type') as CalendarEvent['type'],
      productId: formData.get('productId') as string || undefined,
      description: formData.get('description') as string,
      recurring: formData.get('recurring') === 'on',
      recurringPattern: formData.get('recurringPattern') as CalendarEvent['recurringPattern'] || undefined,
    };
    
    setEvents([...events, newEvent]);
    setIsAddDialogOpen(false);
  };

  const handleDeleteEvent = (eventId: string) => {
    setEvents(events.filter(e => e.id !== eventId));
  };

  const renderCalendarGrid = () => {
    const daysInMonth = getDaysInMonth(currentDate);
    const firstDay = getFirstDayOfMonth(currentDate);
    const days = [];

    // Empty cells for days before the first day of the month
    for (let i = 0; i < firstDay; i++) {
      days.push(<div key={`empty-${i}`} className="h-24 border border-border"></div>);
    }

    // Days of the month
    for (let day = 1; day <= daysInMonth; day++) {
      const date = new Date(currentDate.getFullYear(), currentDate.getMonth(), day);
      const dayEvents = getEventsForDate(date);
      const isToday = date.toDateString() === new Date().toDateString();

      days.push(
        <div key={day} className={`h-24 border border-border p-1 ${isToday ? 'bg-blue-50 dark:bg-blue-900/20' : ''}`}>
          <div className={`text-sm font-medium mb-1 ${isToday ? 'text-blue-600' : ''}`}>
            {day}
          </div>
          <div className="space-y-1">
            {dayEvents.slice(0, 2).map((event) => {
              const EventIcon = eventTypeIcons[event.type];
              return (
                <div
                  key={event.id}
                  className={`text-xs p-1 rounded cursor-pointer ${eventTypeColors[event.type]}`}
                  onClick={() => setSelectedEvent(event)}
                >
                  <div className="flex items-center space-x-1">
                    <EventIcon className="h-3 w-3" />
                    <span className="truncate">{event.title}</span>
                  </div>
                </div>
              );
            })}
            {dayEvents.length > 2 && (
              <div className="text-xs text-muted-foreground">
                +{dayEvents.length - 2} more
              </div>
            )}
          </div>
        </div>
      );
    }

    return days;
  };

  const renderListView = () => {
    const monthEvents = getEventsForMonth(currentDate).sort((a, b) => 
      new Date(a.date).getTime() - new Date(b.date).getTime()
    );

    return (
      <div className="space-y-4">
        {monthEvents.map((event) => {
          const EventIcon = eventTypeIcons[event.type];
          return (
            <Card key={event.id} className="hover:shadow-md transition-shadow">
              <CardContent className="p-4">
                <div className="flex items-start justify-between">
                  <div className="flex items-start space-x-3">
                    <EventIcon className="h-5 w-5 text-muted-foreground mt-1" />
                    <div>
                      <h3 className="font-medium">{event.title}</h3>
                      <p className="text-sm text-muted-foreground">{event.description}</p>
                      {event.productId && (
                        <p className="text-xs text-muted-foreground">
                          Product: {getProductName(event.productId)}
                        </p>
                      )}
                      <div className="flex items-center space-x-2 mt-2">
                        <Badge className={eventTypeColors[event.type]} variant="secondary">
                          {event.type}
                        </Badge>
                        <span className="text-sm text-muted-foreground">
                          {new Date(event.date).toLocaleDateString()}
                        </span>
                        {event.recurring && (
                          <Badge variant="outline">Recurring</Badge>
                        )}
                      </div>
                    </div>
                  </div>
                  <div className="flex space-x-2">
                    <Button variant="outline" size="sm">
                      <Eye className="h-4 w-4" />
                    </Button>
                    {!event.id.startsWith('warranty-') && !event.id.startsWith('amc-') && (
                      <>
                        <Button variant="outline" size="sm">
                          <Edit className="h-4 w-4" />
                        </Button>
                        <Button 
                          variant="outline" 
                          size="sm"
                          onClick={() => handleDeleteEvent(event.id)}
                        >
                          <Trash2 className="h-4 w-4" />
                        </Button>
                      </>
                    )}
                  </div>
                </div>
              </CardContent>
            </Card>
          );
        })}
        {monthEvents.length === 0 && (
          <div className="text-center py-12">
            <CalendarIcon className="h-12 w-12 text-muted-foreground mx-auto mb-4" />
            <p className="text-muted-foreground">No events scheduled for this month.</p>
          </div>
        )}
      </div>
    );
  };

  const upcomingEvents = allEvents
    .filter(event => new Date(event.date) >= new Date())
    .sort((a, b) => new Date(a.date).getTime() - new Date(b.date).getTime())
    .slice(0, 5);

  return (
    <div className="w-full p-8 space-y-8">
      <div className="flex justify-between items-center">
        <div>
          <h1 className="text-3xl font-bold text-foreground">Calendar & Scheduling</h1>
          <p className="text-muted-foreground">Track maintenance schedules and important dates</p>
        </div>
        <div className="flex space-x-2">
          <Select value={selectedView} onValueChange={(value) => setSelectedView(value as 'month' | 'week' | 'list')}>
            <SelectTrigger className="w-32">
              <SelectValue />
            </SelectTrigger>
            <SelectContent>
              <SelectItem value="month">Month</SelectItem>
              <SelectItem value="list">List</SelectItem>
            </SelectContent>
          </Select>
          <Dialog open={isAddDialogOpen} onOpenChange={setIsAddDialogOpen}>
            <DialogTrigger asChild>
              <Button>
                <Plus className="h-4 w-4 mr-2" />
                Add Event
              </Button>
            </DialogTrigger>
            <DialogContent>
              <DialogHeader>
                <DialogTitle>Add Calendar Event</DialogTitle>
                <DialogDescription>Schedule a maintenance or reminder event</DialogDescription>
              </DialogHeader>
              <form onSubmit={handleAddEvent} className="space-y-4">
                <div>
                  <Label htmlFor="title">Event Title</Label>
                  <Input id="title" name="title" required />
                </div>
                <div className="grid grid-cols-2 gap-4">
                  <div>
                    <Label htmlFor="date">Date</Label>
                    <Input id="date" name="date" type="date" required />
                  </div>
                  <div>
                    <Label htmlFor="type">Event Type</Label>
                    <Select name="type" required>
                      <SelectTrigger>
                        <SelectValue placeholder="Select type" />
                      </SelectTrigger>
                      <SelectContent>
                        <SelectItem value="maintenance">Maintenance</SelectItem>
                        <SelectItem value="service">Service</SelectItem>
                        <SelectItem value="warranty">Warranty</SelectItem>
                        <SelectItem value="amc">AMC</SelectItem>
                      </SelectContent>
                    </Select>
                  </div>
                </div>
                <div>
                  <Label htmlFor="productId">Related Product (Optional)</Label>
                  <Select name="productId">
                    <SelectTrigger>
                      <SelectValue placeholder="Select product" />
                    </SelectTrigger>
                    <SelectContent>
                      {sampleProducts.map(product => (
                        <SelectItem key={product.id} value={product.id}>
                          {product.name}
                        </SelectItem>
                      ))}
                    </SelectContent>
                  </Select>
                </div>
                <div>
                  <Label htmlFor="description">Description</Label>
                  <Textarea id="description" name="description" />
                </div>
                <div className="flex items-center space-x-2">
                  <input type="checkbox" id="recurring" name="recurring" />
                  <Label htmlFor="recurring">Recurring Event</Label>
                </div>
                <div>
                  <Label htmlFor="recurringPattern">Recurring Pattern</Label>
                  <Select name="recurringPattern">
                    <SelectTrigger>
                      <SelectValue placeholder="Select pattern" />
                    </SelectTrigger>
                    <SelectContent>
                      <SelectItem value="monthly">Monthly</SelectItem>
                      <SelectItem value="quarterly">Quarterly</SelectItem>
                      <SelectItem value="yearly">Yearly</SelectItem>
                    </SelectContent>
                  </Select>
                </div>
                <div className="flex justify-end space-x-2">
                  <Button type="button" variant="outline" onClick={() => setIsAddDialogOpen(false)}>
                    Cancel
                  </Button>
                  <Button type="submit">Add Event</Button>
                </div>
              </form>
            </DialogContent>
          </Dialog>
        </div>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-4 gap-8">
        <div className="lg:col-span-3">
          <Card>
            <CardHeader>
              <div className="flex items-center justify-between">
                <CardTitle className="flex items-center gap-2">
                  <CalendarIcon className="h-5 w-5" />
                  {currentDate.toLocaleDateString('en-US', { month: 'long', year: 'numeric' })}
                </CardTitle>
                <div className="flex space-x-2">
                  <Button variant="outline" size="sm" onClick={() => navigateMonth('prev')}>
                    <ChevronLeft className="h-4 w-4" />
                  </Button>
                  <Button variant="outline" size="sm" onClick={() => setCurrentDate(new Date())}>
                    Today
                  </Button>
                  <Button variant="outline" size="sm" onClick={() => navigateMonth('next')}>
                    <ChevronRight className="h-4 w-4" />
                  </Button>
                </div>
              </div>
            </CardHeader>
            <CardContent>
              {selectedView === 'month' ? (
                <div>
                  <div className="grid grid-cols-7 gap-0 mb-4">
                    {['Sun', 'Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat'].map(day => (
                      <div key={day} className="p-2 text-center text-sm font-medium text-muted-foreground border border-border">
                        {day}
                      </div>
                    ))}
                  </div>
                  <div className="grid grid-cols-7 gap-0">
                    {renderCalendarGrid()}
                  </div>
                </div>
              ) : (
                renderListView()
              )}
            </CardContent>
          </Card>
        </div>

        <div className="space-y-6">
          <Card>
            <CardHeader>
              <CardTitle>Upcoming Events</CardTitle>
              <CardDescription>Next 5 scheduled events</CardDescription>
            </CardHeader>
            <CardContent className="space-y-3">
              {upcomingEvents.map((event) => {
                const EventIcon = eventTypeIcons[event.type];
                const daysUntil = Math.ceil((new Date(event.date).getTime() - new Date().getTime()) / (1000 * 60 * 60 * 24));
                
                return (
                  <div key={event.id} className="flex items-center space-x-3 p-2 border rounded-lg">
                    <EventIcon className="h-4 w-4 text-muted-foreground" />
                    <div className="flex-1">
                      <p className="text-sm font-medium truncate">{event.title}</p>
                      <p className="text-xs text-muted-foreground">
                        {daysUntil === 0 ? 'Today' : 
                         daysUntil === 1 ? 'Tomorrow' : 
                         `In ${daysUntil} days`}
                      </p>
                    </div>
                    <Badge className={eventTypeColors[event.type]} variant="secondary">
                      {event.type}
                    </Badge>
                  </div>
                );
              })}
              {upcomingEvents.length === 0 && (
                <p className="text-center text-muted-foreground py-4">
                  No upcoming events
                </p>
              )}
            </CardContent>
          </Card>

          <Card>
            <CardHeader>
              <CardTitle>Quick Stats</CardTitle>
            </CardHeader>
            <CardContent className="space-y-3">
              <div className="flex justify-between">
                <span className="text-sm text-muted-foreground">This Month:</span>
                <span className="font-medium">{getEventsForMonth(currentDate).length} events</span>
              </div>
              <div className="flex justify-between">
                <span className="text-sm text-muted-foreground">Warranties Expiring:</span>
                <span className="font-medium">{sampleWarranties.filter(w => w.status === 'expiring').length}</span>
              </div>
              <div className="flex justify-between">
                <span className="text-sm text-muted-foreground">AMCs Due:</span>
                <span className="font-medium">{sampleAMCs.filter(a => a.status === 'expiring').length}</span>
              </div>
              <div className="flex justify-between">
                <span className="text-sm text-muted-foreground">Recurring Events:</span>
                <span className="font-medium">{events.filter(e => e.recurring).length}</span>
              </div>
            </CardContent>
          </Card>
        </div>
      </div>

      {/* Event Details Dialog */}
      <Dialog open={!!selectedEvent} onOpenChange={() => setSelectedEvent(null)}>
        <DialogContent>
          <DialogHeader>
            <DialogTitle>{selectedEvent?.title}</DialogTitle>
            <DialogDescription>Event details</DialogDescription>
          </DialogHeader>
          {selectedEvent && (
            <div className="space-y-4">
              <div className="grid grid-cols-2 gap-4">
                <div>
                  <Label className="text-sm font-medium text-muted-foreground">Date</Label>
                  <p className="text-sm">{new Date(selectedEvent.date).toLocaleDateString()}</p>
                </div>
                <div>
                  <Label className="text-sm font-medium text-muted-foreground">Type</Label>
                  <Badge className={eventTypeColors[selectedEvent.type]} variant="secondary">
                    {selectedEvent.type}
                  </Badge>
                </div>
              </div>
              {selectedEvent.productId && (
                <div>
                  <Label className="text-sm font-medium text-muted-foreground">Product</Label>
                  <p className="text-sm">{getProductName(selectedEvent.productId)}</p>
                </div>
              )}
              {selectedEvent.description && (
                <div>
                  <Label className="text-sm font-medium text-muted-foreground">Description</Label>
                  <p className="text-sm">{selectedEvent.description}</p>
                </div>
              )}
              {selectedEvent.recurring && (
                <div>
                  <Label className="text-sm font-medium text-muted-foreground">Recurring</Label>
                  <p className="text-sm">{selectedEvent.recurringPattern}</p>
                </div>
              )}
            </div>
          )}
        </DialogContent>
      </Dialog>
    </div>
  );
}
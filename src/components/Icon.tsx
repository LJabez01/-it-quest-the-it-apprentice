import {
  Activity, AlertTriangle, ArrowDown, ArrowLeft, ArrowRight, ArrowUp, Award, BadgeCheck, BarChart3, BookOpen, Brain, Bug, Cable,
  CalendarCheck, Check, CheckCircle2, ChevronRight, CircuitBoard, ClipboardList, Code2, Coins, Compass, Cpu, Crown, Database, Download,
  Droplet, Eye, FileText, Flame, FlaskConical, Footprints, Gauge, Gift, Globe, GraduationCap, HardDrive, Hash, History, Home, Image, Info,
  Keyboard, Laptop, LayoutDashboard, Library, Lightbulb, Link2, ListOrdered, Loader2, Lock, Map, Menu, MemoryStick, MessageCircle,
  MessageSquareText, Monitor, MousePointer2, Network, Play, Plug, Plus, Power, Printer, RefreshCw, RotateCcw, Router, ScrollText,
  Search, Send, Server, Settings, ShieldAlert, Sparkles, Star, Sun, Swords, Table, Target, TerminalSquare, Ticket, Trash2, Trophy,
  Unlink, Upload, User, Volume2, Wifi, Wrench, X, XCircle, Zap, type LucideIcon,
} from 'lucide-react';

const ICONS: Record<string, LucideIcon> = {
  Activity, AlertTriangle, ArrowDown, ArrowLeft, ArrowRight, ArrowUp, Award, BadgeCheck, BarChart3, BookOpen, Brain, Bug, Cable,
  CalendarCheck, Check, CheckCircle2, ChevronRight, CircuitBoard, ClipboardList, Code2, Coins, Compass, Cpu, Crown, Database, Download,
  Droplet, Eye, FileText, Flame, FlaskConical, Footprints, Gauge, Gift, Globe, GraduationCap, HardDrive, Hash, History, Home, Image, Info,
  Keyboard, Laptop, LayoutDashboard, Library, Lightbulb, Link2, ListOrdered, Loader2, Lock, Map, Menu, MemoryStick, MessageCircle,
  MessageSquareText, Monitor, MousePointer2, Network, Play, Plug, Plus, Power, Printer, RefreshCw, RotateCcw, Router, ScrollText,
  Search, Send, Server, Settings, ShieldAlert, Sparkles, Star, Sun, Swords, Table, Target, TerminalSquare, Ticket, Trash2, Trophy,
  Unlink, Upload, User, Volume2, Wifi, Wrench, X, XCircle, Zap,
};

export function Icon({ name, className = 'h-5 w-5', ...rest }: { name: string; className?: string; 'aria-hidden'?: boolean }) {
  const C = ICONS[name] ?? Sparkles;
  return <C className={className} aria-hidden={rest['aria-hidden'] ?? true} />;
}

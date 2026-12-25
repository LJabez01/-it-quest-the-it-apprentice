import type { WidgetSpec } from '../../types';
import { HardwareExplorer } from '../troubleshooting/HardwareExplorer';
import { TaskManagerSim } from '../troubleshooting/TaskManagerSim';
import { DeviceManagerSim } from '../troubleshooting/DeviceManagerSim';
import { UpdateCenterSim } from '../troubleshooting/UpdateCenterSim';
import { SupportChat } from '../troubleshooting/SupportChat';
import { TicketTriage, InfoPanel } from '../troubleshooting/TicketTriage';
import { NetworkBasics } from '../networking/NetworkBasics';
import { IpExplorer } from '../networking/IpExplorer';
import { DnsDhcpVisual } from '../networking/DnsDhcpVisual';
import { TerminalSim } from '../networking/TerminalSim';
import { NetworkBuilder } from '../networking/NetworkBuilder';
import { SqlPlayground } from '../sql/SqlPlayground';
import { PythonPlayground } from '../python/PythonPlayground';
import { ShopSandbox } from '../qa/ShopSandbox';
import { BugHunt } from '../qa/BugHunt';
import { TestCaseDesigner } from '../qa/TestCaseDesigner';
import { PwRunner } from '../qa/PwRunner';

export function widgetKey(w: WidgetSpec): string {
  return JSON.stringify(w);
}

export function WidgetHost({ spec, onEvent, onCommand }: { spec: WidgetSpec; onEvent?: (e: string) => void; onCommand?: (cmd: string, events: string[]) => void }) {
  switch (spec.id) {
    case 'hardware-explorer':
      return <HardwareExplorer onEvent={onEvent} />;
    case 'task-manager':
      return <TaskManagerSim scenario={spec.scenario} onEvent={onEvent} />;
    case 'device-manager':
      return <DeviceManagerSim scenario={spec.scenario} onEvent={onEvent} />;
    case 'update-center':
      return <UpdateCenterSim onEvent={onEvent} />;
    case 'support-chat':
      return <SupportChat scenario={spec.scenario} onEvent={onEvent} />;
    case 'ticket-triage':
      return <TicketTriage onEvent={onEvent} />;
    case 'network-basics':
      return <NetworkBasics onEvent={onEvent} />;
    case 'ip-explorer':
      return <IpExplorer onEvent={onEvent} />;
    case 'dns-dhcp':
      return <DnsDhcpVisual onEvent={onEvent} />;
    case 'terminal':
      return <TerminalSim net={spec.net} onEvent={onEvent} onCommand={onCommand} />;
    case 'network-builder':
      return <NetworkBuilder goal={spec.goal} onEvent={onEvent} />;
    case 'sql-playground':
      return <SqlPlayground initialQuery={spec.initialQuery} examples={spec.examples} onEvent={onEvent} />;
    case 'python-playground':
      return <PythonPlayground starterCode={spec.starterCode} stdin={spec.stdin} onEvent={onEvent} />;
    case 'info-panel':
      return <InfoPanel title={spec.title} blocks={spec.blocks} onEvent={onEvent} />;
    case 'shoplite':
      return <ShopSandbox bugs={spec.bugs} buildPicker={spec.buildPicker} startPath={spec.startPath} onEvent={onEvent} />;
    case 'bug-hunt':
      return <BugHunt bugs={spec.bugs} onEvent={onEvent} />;
    case 'test-case-designer':
      return <TestCaseDesigner onEvent={onEvent} />;
    case 'pw-runner':
      return <PwRunner starter={spec.starter} bugs={spec.bugs} buildPicker={spec.buildPicker} onEvent={onEvent} />;
  }
}

import { Ionicons } from '@expo/vector-icons';
import { useEffect, useMemo, useState } from 'react';
import {
  ActivityIndicator,
  Platform,
  Pressable,
  ScrollView,
  StyleSheet,
  Text,
  TextInput,
  View
} from 'react-native';
import { organizeReport } from '../src/domain/organize';
import { exportIssuePackage } from '../src/domain/exportPackage';
import { sampleSessions } from '../src/domain/samples';
import { BugSession, ExportedPackage } from '../src/domain/types';
import { createDefaultStore } from '../src/storage/createStore';
import { MemorySessionStore } from '../src/storage/memoryStore';
import { SessionStore } from '../src/storage/sessionStore';

function bytesToBase64(bytes: Uint8Array): string {
  let binary = '';
  for (const byte of bytes) {
    binary += String.fromCharCode(byte);
  }
  return typeof btoa === 'function' ? btoa(binary) : '';
}

async function downloadZip(pkg: ExportedPackage): Promise<void> {
  if (Platform.OS !== 'web') {
    return;
  }
  const copy = new Uint8Array(pkg.zipBytes.byteLength);
  copy.set(pkg.zipBytes);
  const blob = new Blob([copy.buffer], { type: 'application/zip' });
  const url = URL.createObjectURL(blob);
  const link = document.createElement('a');
  link.href = url;
  link.download = 'bugpocket-relay-session.zip';
  link.click();
  URL.revokeObjectURL(url);
}

export default function HomeScreen() {
  const store = useMemo<SessionStore>(() => {
    try {
      return createDefaultStore();
    } catch {
      return new MemorySessionStore();
    }
  }, []);
  const [sessions, setSessions] = useState<BugSession[]>([]);
  const [activeId, setActiveId] = useState<string>('');
  const [noteDraft, setNoteDraft] = useState('Step 4: Retry after clearing the local cache.');
  const [status, setStatus] = useState('Loading local workspace');
  const [exported, setExported] = useState<ExportedPackage | null>(null);
  const [busy, setBusy] = useState(true);

  const active = sessions.find((session) => session.id === activeId) ?? sessions[0];
  const report = active ? organizeReport(active) : null;

  useEffect(() => {
    let mounted = true;
    async function boot() {
      await store.init();
      const existing = await store.list();
      if (existing.length === 0) {
        for (const session of sampleSessions()) {
          await store.save(session);
        }
      }
      const loaded = await store.list();
      if (mounted) {
        setSessions(loaded);
        setActiveId(loaded[0]?.id ?? '');
        setStatus('Ready for local evidence capture');
        setBusy(false);
      }
    }
    boot().catch((error: unknown) => {
      setStatus(error instanceof Error ? error.message : 'Unable to load sessions');
      setBusy(false);
    });
    return () => {
      mounted = false;
    };
  }, [store]);

  async function appendNote() {
    if (!active || !noteDraft.trim()) {
      return;
    }
    const now = new Date('2026-01-05T10:00:00.000Z').toISOString();
    const updated: BugSession = {
      ...active,
      updatedAt: now,
      notes: [
        ...active.notes,
        {
          id: `note_${active.notes.length + 1}`,
          kind: 'text',
          body: noteDraft.trim(),
          createdAt: now
        }
      ]
    };
    await store.save(updated);
    setSessions(await store.list());
    setActiveId(updated.id);
    setNoteDraft('');
    setStatus('Note saved locally');
  }

  async function exportActive() {
    if (!active) {
      return;
    }
    setBusy(true);
    const pkg = await exportIssuePackage(active);
    setExported(pkg);
    await downloadZip(pkg);
    setStatus(`Export package ready: ${pkg.checksumSha256.slice(0, 12)}`);
    setBusy(false);
  }

  if (busy && sessions.length === 0) {
    return (
      <View style={styles.loading}>
        <ActivityIndicator size="small" color="#0f766e" />
        <Text style={styles.muted}>Preparing local sessions</Text>
      </View>
    );
  }

  return (
    <ScrollView style={styles.screen} contentContainerStyle={styles.content}>
      <View style={styles.header}>
        <View>
          <Text style={styles.brand}>BugPocket Relay</Text>
          <Text style={styles.subtitle}>
            Capture mobile QA evidence locally, redact sensitive screenshot regions, and export
            structured GitHub Issue packages.
          </Text>
        </View>
        <Pressable
          accessibilityRole="button"
          accessibilityLabel="Export active session"
          onPress={exportActive}
          style={({ pressed }) => [styles.primaryButton, pressed && styles.pressed]}
        >
          <Ionicons name="archive-outline" size={18} color="#ffffff" />
          <Text style={styles.primaryText}>Export ZIP</Text>
        </Pressable>
      </View>

      <View style={styles.statusBar}>
        <Text style={styles.status}>{status}</Text>
        <Text style={styles.status}>v0.1.0 local only</Text>
      </View>

      <View style={styles.layout}>
        <View style={styles.sidebar}>
          <Text style={styles.sectionTitle}>Sessions</Text>
          {sessions.map((session) => (
            <Pressable
              key={session.id}
              accessibilityRole="button"
              onPress={() => setActiveId(session.id)}
              style={[styles.sessionRow, active?.id === session.id && styles.activeRow]}
            >
              <Text style={styles.sessionTitle}>{session.title}</Text>
              <Text style={styles.sessionMeta}>
                {session.attachments.length} attachments, {session.notes.length} notes
              </Text>
            </Pressable>
          ))}
        </View>

        <View style={styles.mainPanel}>
          {active && report ? (
            <>
              <Text style={styles.title}>{active.title}</Text>
              <View style={styles.metricGrid}>
                <Metric label="Platform" value={active.device.platform} />
                <Metric
                  label="Screen"
                  value={`${active.device.screenWidth}x${active.device.screenHeight}`}
                />
                <Metric label="Timezone" value={active.device.timezone} />
                <Metric label="App" value={active.device.appVersion} />
              </View>

              <Text style={styles.sectionTitle}>Evidence Notes</Text>
              {active.notes.map((note) => (
                <View key={note.id} style={styles.noteRow}>
                  <Text style={styles.noteKind}>{note.kind}</Text>
                  <Text style={styles.noteBody}>{note.body}</Text>
                </View>
              ))}

              <View style={styles.inputRow}>
                <TextInput
                  accessibilityLabel="New reproduction note"
                  value={noteDraft}
                  onChangeText={setNoteDraft}
                  style={styles.input}
                />
                <Pressable
                  accessibilityRole="button"
                  accessibilityLabel="Save note"
                  onPress={appendNote}
                  style={({ pressed }) => [styles.iconButton, pressed && styles.pressed]}
                >
                  <Ionicons name="add" size={22} color="#0f172a" />
                </Pressable>
              </View>

              <Text style={styles.sectionTitle}>Issue Preview</Text>
              <View style={styles.preview}>
                <Text style={styles.previewHeading}>Steps</Text>
                {report.stepsToReproduce.map((step, index) => (
                  <Text key={step} style={styles.previewText}>
                    {index + 1}. {step}
                  </Text>
                ))}
                <Text style={styles.previewHeading}>Expected</Text>
                <Text style={styles.previewText}>{report.expectedResult}</Text>
                <Text style={styles.previewHeading}>Actual</Text>
                <Text style={styles.previewText}>{report.actualResult}</Text>
              </View>
            </>
          ) : (
            <Text style={styles.muted}>No session loaded.</Text>
          )}
        </View>

        <View style={styles.attachments}>
          <Text style={styles.sectionTitle}>Attachments</Text>
          {active?.attachments.map((attachment) => (
            <View key={attachment.id} style={styles.attachmentRow}>
              <View style={styles.thumb}>
                <Text style={styles.thumbText}>
                  {attachment.kind === 'screenshot' ? 'PNG' : attachment.kind.toUpperCase()}
                </Text>
              </View>
              <View style={styles.attachmentText}>
                <Text style={styles.sessionTitle}>{attachment.filename}</Text>
                <Text style={styles.sessionMeta}>
                  {Math.round(attachment.bytes.byteLength / 1024)} KB,
                  {attachment.redactions.length > 0 ? ' redacted pixels applied' : ' original'}
                </Text>
              </View>
            </View>
          ))}
          {active?.attachments[0] ? (
            <Text selectable style={styles.dataUri}>
              data:image/png;base64,{bytesToBase64(active.attachments[0].bytes).slice(0, 72)}...
            </Text>
          ) : null}
          {exported ? (
            <View style={styles.preview}>
              <Text style={styles.previewHeading}>Last Export</Text>
              <Text selectable style={styles.previewText}>
                SHA256 {exported.checksumSha256}
              </Text>
            </View>
          ) : null}
        </View>
      </View>
    </ScrollView>
  );
}

function Metric({ label, value }: { label: string; value: string }) {
  return (
    <View style={styles.metric}>
      <Text style={styles.metricLabel}>{label}</Text>
      <Text style={styles.metricValue}>{value}</Text>
    </View>
  );
}

const styles = StyleSheet.create({
  screen: {
    backgroundColor: '#f8fafc'
  },
  content: {
    padding: 24,
    gap: 18,
    minHeight: '100%'
  },
  loading: {
    minHeight: '100%',
    alignItems: 'center',
    justifyContent: 'center',
    gap: 12,
    backgroundColor: '#f8fafc'
  },
  header: {
    gap: 16,
    flexDirection: Platform.select({ web: 'row', default: 'column' }),
    justifyContent: 'space-between',
    alignItems: Platform.select({ web: 'center', default: 'stretch' })
  },
  brand: {
    color: '#0f172a',
    fontSize: 40,
    lineHeight: 46,
    fontWeight: '800'
  },
  subtitle: {
    marginTop: 8,
    maxWidth: 780,
    color: '#334155',
    fontSize: 16,
    lineHeight: 24
  },
  primaryButton: {
    minHeight: 44,
    paddingHorizontal: 18,
    borderRadius: 8,
    backgroundColor: '#0f766e',
    alignItems: 'center',
    justifyContent: 'center',
    flexDirection: 'row',
    gap: 8
  },
  primaryText: {
    color: '#ffffff',
    fontWeight: '700'
  },
  pressed: {
    transform: [{ translateY: 1 }],
    opacity: 0.92
  },
  statusBar: {
    borderRadius: 8,
    borderWidth: 1,
    borderColor: '#cbd5e1',
    backgroundColor: '#ffffff',
    padding: 12,
    gap: 6,
    flexDirection: Platform.select({ web: 'row', default: 'column' }),
    justifyContent: 'space-between'
  },
  status: {
    color: '#334155',
    fontSize: 13
  },
  layout: {
    gap: 18,
    flexDirection: Platform.select({ web: 'row', default: 'column' })
  },
  sidebar: {
    flexBasis: 280,
    gap: 10
  },
  mainPanel: {
    flex: 1,
    minWidth: 280,
    gap: 14
  },
  attachments: {
    flexBasis: 320,
    gap: 10
  },
  sectionTitle: {
    color: '#0f172a',
    fontSize: 15,
    fontWeight: '800'
  },
  title: {
    color: '#0f172a',
    fontSize: 26,
    lineHeight: 32,
    fontWeight: '800'
  },
  sessionRow: {
    minHeight: 72,
    borderRadius: 8,
    borderWidth: 1,
    borderColor: '#cbd5e1',
    backgroundColor: '#ffffff',
    padding: 12,
    justifyContent: 'center'
  },
  activeRow: {
    borderColor: '#0f766e',
    backgroundColor: '#ecfdf5'
  },
  sessionTitle: {
    color: '#0f172a',
    fontSize: 14,
    lineHeight: 19,
    fontWeight: '700'
  },
  sessionMeta: {
    color: '#475569',
    fontSize: 12,
    lineHeight: 18
  },
  metricGrid: {
    display: 'flex',
    flexDirection: Platform.select({ web: 'row', default: 'column' }),
    gap: 10,
    flexWrap: 'wrap'
  },
  metric: {
    minWidth: 140,
    borderRadius: 8,
    borderWidth: 1,
    borderColor: '#cbd5e1',
    backgroundColor: '#ffffff',
    padding: 12
  },
  metricLabel: {
    color: '#64748b',
    fontSize: 12,
    fontWeight: '700'
  },
  metricValue: {
    color: '#0f172a',
    fontSize: 16,
    fontWeight: '800'
  },
  noteRow: {
    borderLeftWidth: 3,
    borderLeftColor: '#0f766e',
    backgroundColor: '#ffffff',
    padding: 12,
    gap: 4
  },
  noteKind: {
    color: '#0f766e',
    fontSize: 11,
    fontWeight: '800',
    textTransform: 'uppercase'
  },
  noteBody: {
    color: '#1e293b',
    fontSize: 14,
    lineHeight: 20
  },
  inputRow: {
    flexDirection: 'row',
    gap: 10,
    alignItems: 'center'
  },
  input: {
    flex: 1,
    minHeight: 44,
    borderRadius: 8,
    borderWidth: 1,
    borderColor: '#94a3b8',
    backgroundColor: '#ffffff',
    color: '#0f172a',
    paddingHorizontal: 12
  },
  iconButton: {
    width: 44,
    height: 44,
    borderRadius: 8,
    borderWidth: 1,
    borderColor: '#94a3b8',
    backgroundColor: '#ffffff',
    alignItems: 'center',
    justifyContent: 'center'
  },
  preview: {
    borderRadius: 8,
    borderWidth: 1,
    borderColor: '#cbd5e1',
    backgroundColor: '#ffffff',
    padding: 14,
    gap: 8
  },
  previewHeading: {
    color: '#0f766e',
    fontSize: 12,
    fontWeight: '800',
    textTransform: 'uppercase'
  },
  previewText: {
    color: '#1e293b',
    fontSize: 14,
    lineHeight: 21
  },
  attachmentRow: {
    flexDirection: 'row',
    gap: 10,
    alignItems: 'center',
    borderRadius: 8,
    borderWidth: 1,
    borderColor: '#cbd5e1',
    backgroundColor: '#ffffff',
    padding: 10
  },
  thumb: {
    width: 48,
    height: 48,
    borderRadius: 6,
    backgroundColor: '#0f766e',
    alignItems: 'center',
    justifyContent: 'center'
  },
  thumbText: {
    color: '#ffffff',
    fontSize: 12,
    fontWeight: '800'
  },
  attachmentText: {
    flex: 1,
    minWidth: 0
  },
  dataUri: {
    color: '#475569',
    fontSize: 11,
    lineHeight: 16
  },
  muted: {
    color: '#475569',
    fontSize: 14
  }
});

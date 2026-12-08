import { useMemo, useState } from 'react';
import { Modal, Pressable, ScrollView, StyleSheet, Text, TextInput, View } from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { Button } from '@/components/common/Button';
import { Card } from '@/components/common/Card';
import { EmptyState } from '@/components/common/EmptyState';
import { LocalOnlyNotice, ProfilePage, ProfileSecondaryButton, PROFILE_ACCENT } from '@/features/customer/profile-ui';
import { useProfileData, type SupportTicket } from '@/features/customer/profile-store';
import { toast } from '@/store/toast-store';
import { colors, radius, spacing } from '@/theme';

const CATEGORIES = ['Booking Help', 'Payment Issues', 'Cancellation & Refunds', 'Account Issues', 'Other'];

const FAQS = [
  { category: 'Booking Help', question: 'How do I book a service?', answer: 'Choose a service from Home, select a package, date and available time, then add it to your cart to continue.' },
  { category: 'Booking Help', question: 'Where can I see my booking status?', answer: 'Open Bookings from the bottom navigation. Select a booking to view its status and progress.' },
  { category: 'Payment Issues', question: 'When will I be charged?', answer: 'Payment options and charge timing depend on the booking. Check the payment summary in your booking details.' },
  { category: 'Payment Issues', question: 'My payment status looks incorrect. What should I do?', answer: 'Create a support ticket with the booking ID and a brief description. Do not include full card details.' },
  { category: 'Cancellation & Refunds', question: 'Can I cancel a booking?', answer: 'Cancellation is available only for eligible bookings. Open the booking details screen to check its current options.' },
  { category: 'Cancellation & Refunds', question: 'How can I ask about a refund?', answer: 'Create a ticket under Cancellation & Refunds and include the related booking ID if available.' },
  { category: 'Account Issues', question: 'How do I update my profile?', answer: 'Open Profile, choose My Profile, and edit the information available in your account.' },
];

export default function HelpSupportScreen() {
  const tickets = useProfileData((state) => state.tickets);
  const addTicket = useProfileData((state) => state.addTicket);
  const [query, setQuery] = useState('');
  const [openFaq, setOpenFaq] = useState<string | null>(null);
  const [formOpen, setFormOpen] = useState(false);
  const [category, setCategory] = useState(CATEGORIES[0]);
  const [subject, setSubject] = useState('');
  const [description, setDescription] = useState('');
  const [bookingId, setBookingId] = useState('');
  const [error, setError] = useState('');

  const filteredFaqs = useMemo(() => {
    const normalized = query.trim().toLowerCase();
    return FAQS.filter((faq) => !normalized
      || `${faq.question} ${faq.answer} ${faq.category}`.toLowerCase().includes(normalized));
  }, [query]);

  function submitTicket() {
    const cleanSubject = subject.trim();
    const cleanDescription = description.trim();
    const cleanBookingId = bookingId.trim();
    if (cleanSubject.length < 4) {
      setError('Enter a subject with at least 4 characters.');
      return;
    }
    if (cleanDescription.length < 15) {
      setError('Please describe the issue in at least 15 characters.');
      return;
    }
    if (cleanBookingId && !/^LC-[A-Z0-9-]+$/i.test(cleanBookingId)) {
      setError('Enter a valid booking ID, such as LC-1028.');
      return;
    }
    addTicket({
      category,
      subject: cleanSubject,
      description: cleanDescription,
      ...(cleanBookingId ? { bookingId: cleanBookingId.toUpperCase() } : {}),
    });
    setSubject('');
    setDescription('');
    setBookingId('');
    setError('');
    setFormOpen(false);
    toast.info('Ticket preview saved for this session only. Ticket submission is not connected.');
  }

  function unavailableContact() {
    toast.info('Support contact details are not configured. Please raise a support ticket.');
  }

  return (
    <ProfilePage title="Help & Support">
      <LocalOnlyNotice>
        FAQs are app guidance. Ticket history is stored only for this session; support ticket and contact APIs are not connected.
      </LocalOnlyNotice>
      <View style={styles.searchWrap}>
        <Ionicons name="search-outline" size={18} color={colors.inactive} />
        <TextInput
          accessibilityLabel="Search frequently asked questions"
          value={query}
          onChangeText={setQuery}
          placeholder="Search FAQs"
          placeholderTextColor={colors.inactive}
          style={styles.search}
          returnKeyType="search"
        />
        {query ? (
          <Pressable accessibilityRole="button" accessibilityLabel="Clear FAQ search" onPress={() => setQuery('')}>
            <Ionicons name="close-circle" size={18} color={colors.inactive} />
          </Pressable>
        ) : null}
      </View>

      <View style={styles.sectionHeader}>
        <Text style={styles.sectionTitle}>Frequently asked questions</Text>
      </View>
      {filteredFaqs.length ? (
        <View style={styles.faqList}>
          {filteredFaqs.map((faq) => (
            <Card key={faq.question} style={styles.faqCard}>
              <Pressable
                accessibilityRole="button"
                accessibilityState={{ expanded: openFaq === faq.question }}
                onPress={() => setOpenFaq(openFaq === faq.question ? null : faq.question)}
                style={styles.faqQuestion}
              >
                <View style={styles.faqText}>
                  <Text style={styles.faqCategory}>{faq.category}</Text>
                  <Text style={styles.question}>{faq.question}</Text>
                </View>
                <Ionicons name={openFaq === faq.question ? 'chevron-up' : 'chevron-down'} size={18} color={PROFILE_ACCENT} />
              </Pressable>
              {openFaq === faq.question ? <Text style={styles.answer}>{faq.answer}</Text> : null}
            </Card>
          ))}
        </View>
      ) : (
        <EmptyState icon="search-outline" title="No matching FAQs" message="Try a different search term." accentColor={PROFILE_ACCENT} accentSoftColor="#FFF1E5" />
      )}

      <View style={styles.sectionHeader}>
        <Text style={styles.sectionTitle}>Contact support</Text>
      </View>
      <View style={styles.contactOptions}>
        <ContactOption icon="call-outline" title="Call support" subtitle="Contact details unavailable" onPress={unavailableContact} />
        <ContactOption icon="mail-outline" title="Email support" subtitle="Contact details unavailable" onPress={unavailableContact} />
      </View>
      <Pressable accessibilityRole="button" onPress={() => setFormOpen(true)} style={styles.ticketButton}>
        <Ionicons name="create-outline" size={18} color="#FFFFFF" />
        <Text style={styles.ticketButtonText}>Raise a support ticket</Text>
      </Pressable>

      <View style={styles.sectionHeader}>
        <Text style={styles.sectionTitle}>Your tickets</Text>
        <Text style={styles.ticketCount}>{tickets.length}</Text>
      </View>
      {tickets.length ? (
        <View style={styles.faqList}>
          {tickets.map((ticket) => <TicketCard key={ticket.id} ticket={ticket} />)}
        </View>
      ) : (
        <Text style={styles.emptyHistory}>You don’t have any tickets in this session.</Text>
      )}

      <Modal visible={formOpen} transparent animationType="slide" onRequestClose={() => setFormOpen(false)}>
        <View style={styles.modalBackdrop}>
          <View style={styles.modalCard}>
            <View style={styles.modalHeader}>
              <Text style={styles.modalTitle}>Raise a ticket</Text>
              <Pressable accessibilityRole="button" accessibilityLabel="Close ticket form" onPress={() => setFormOpen(false)}>
                <Ionicons name="close" size={23} color={colors.textMuted} />
              </Pressable>
            </View>
            <ScrollView keyboardShouldPersistTaps="handled" contentContainerStyle={styles.form}>
              <Text style={styles.label}>Issue category</Text>
              <View style={styles.categoryWrap}>
                {CATEGORIES.map((item) => (
                  <Pressable
                    key={item}
                    accessibilityRole="button"
                    accessibilityState={{ selected: category === item }}
                    onPress={() => setCategory(item)}
                    style={[styles.categoryChip, category === item && styles.categoryChipSelected]}
                  >
                    <Text style={[styles.categoryText, category === item && styles.categoryTextSelected]}>{item}</Text>
                  </Pressable>
                ))}
              </View>
              <Text style={styles.label}>Subject</Text>
              <TextInput value={subject} onChangeText={setSubject} placeholder="Briefly summarize the issue" placeholderTextColor={colors.inactive} style={styles.input} maxLength={100} />
              <Text style={styles.label}>Description</Text>
              <TextInput value={description} onChangeText={setDescription} placeholder="Tell us what happened" placeholderTextColor={colors.inactive} style={[styles.input, styles.multiline]} multiline textAlignVertical="top" maxLength={1000} />
              <Text style={styles.label}>Booking ID (optional)</Text>
              <TextInput value={bookingId} onChangeText={setBookingId} placeholder="e.g. LC-1028" placeholderTextColor={colors.inactive} style={styles.input} autoCapitalize="characters" maxLength={24} />
              {error ? <Text accessibilityRole="alert" style={styles.error}>{error}</Text> : null}
            </ScrollView>
            <View style={styles.modalActions}>
              <ProfileSecondaryButton title="Cancel" onPress={() => setFormOpen(false)} style={styles.cancelButton} />
              <Button title="Save ticket preview" onPress={submitTicket} style={styles.submitButton} />
            </View>
          </View>
        </View>
      </Modal>
    </ProfilePage>
  );
}

function ContactOption({ icon, title, subtitle, onPress }: { icon: 'call-outline' | 'mail-outline'; title: string; subtitle: string; onPress: () => void }) {
  return (
    <Pressable accessibilityRole="button" onPress={onPress} style={({ pressed }) => [styles.contactOption, pressed && styles.pressed]}>
      <View style={styles.contactIcon}><Ionicons name={icon} size={19} color={PROFILE_ACCENT} /></View>
      <View style={styles.contactInfo}>
        <Text style={styles.contactTitle}>{title}</Text>
        <Text style={styles.contactSubtitle}>{subtitle}</Text>
      </View>
      <Ionicons name="chevron-forward" size={17} color={colors.inactive} />
    </Pressable>
  );
}

function TicketCard({ ticket }: { ticket: SupportTicket }) {
  return (
    <Card style={styles.ticketCard}>
      <View style={styles.ticketHeader}>
        <Text style={styles.ticketSubject}>{ticket.subject}</Text>
        <View style={styles.statusBadge}><Text style={styles.statusText}>{ticket.status}</Text></View>
      </View>
      <Text style={styles.ticketMeta}>{ticket.category}{ticket.bookingId ? ` · ${ticket.bookingId}` : ''}</Text>
      <Text numberOfLines={3} style={styles.ticketDescription}>{ticket.description}</Text>
      <Text style={styles.ticketMeta}>Saved {new Date(ticket.createdAt).toLocaleString()}</Text>
    </Card>
  );
}

const styles = StyleSheet.create({
  searchWrap: { minHeight: 46, flexDirection: 'row', alignItems: 'center', gap: spacing.sm, paddingHorizontal: spacing.md, borderWidth: 1, borderColor: colors.border, borderRadius: radius.md, backgroundColor: '#FFFFFF' },
  search: { flex: 1, paddingVertical: spacing.sm, color: colors.text, fontSize: 13 },
  sectionHeader: { flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between', marginTop: spacing.sm },
  sectionTitle: { color: colors.text, fontSize: 15, fontWeight: '800' },
  faqList: { gap: spacing.sm },
  faqCard: { padding: spacing.md, gap: spacing.sm },
  faqQuestion: { flexDirection: 'row', alignItems: 'center', gap: spacing.md },
  faqText: { flex: 1, gap: 4 },
  faqCategory: { color: PROFILE_ACCENT, fontSize: 10, fontWeight: '700' },
  question: { color: colors.text, fontSize: 13, fontWeight: '700' },
  answer: { color: colors.textMuted, fontSize: 12, lineHeight: 18, paddingTop: spacing.sm, borderTopWidth: StyleSheet.hairlineWidth, borderTopColor: colors.border },
  contactOptions: { gap: spacing.sm },
  contactOption: { flexDirection: 'row', alignItems: 'center', gap: spacing.md, padding: spacing.md, borderRadius: radius.lg, backgroundColor: '#FFFFFF' },
  contactIcon: { width: 40, height: 40, alignItems: 'center', justifyContent: 'center', borderRadius: radius.md, backgroundColor: '#FFF1E5' },
  contactInfo: { flex: 1, gap: 3 },
  contactTitle: { color: colors.text, fontSize: 13, fontWeight: '700' },
  contactSubtitle: { color: colors.textMuted, fontSize: 10 },
  ticketButton: { minHeight: 46, flexDirection: 'row', alignItems: 'center', justifyContent: 'center', gap: spacing.sm, borderRadius: radius.md, backgroundColor: PROFILE_ACCENT },
  ticketButtonText: { color: '#FFFFFF', fontSize: 13, fontWeight: '700' },
  ticketCount: { color: colors.textMuted, fontSize: 12, fontWeight: '700' },
  emptyHistory: { padding: spacing.md, color: colors.textMuted, fontSize: 12, textAlign: 'center', backgroundColor: '#FFFFFF', borderRadius: radius.md },
  ticketCard: { gap: spacing.sm, padding: spacing.md },
  ticketHeader: { flexDirection: 'row', alignItems: 'flex-start', gap: spacing.sm },
  ticketSubject: { flex: 1, color: colors.text, fontSize: 13, fontWeight: '800' },
  statusBadge: { backgroundColor: '#FFF1E5', borderRadius: radius.full, paddingHorizontal: spacing.sm, paddingVertical: 4 },
  statusText: { color: '#B95719', fontSize: 9, fontWeight: '800' },
  ticketMeta: { color: colors.textMuted, fontSize: 10 },
  ticketDescription: { color: colors.text, fontSize: 11, lineHeight: 16 },
  modalBackdrop: { flex: 1, justifyContent: 'flex-end', backgroundColor: '#00000066' },
  modalCard: { maxHeight: '90%', gap: spacing.md, padding: spacing.lg, paddingBottom: spacing.xl, borderTopLeftRadius: radius.xl, borderTopRightRadius: radius.xl, backgroundColor: '#FFFFFF' },
  modalHeader: { flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between' },
  modalTitle: { color: colors.text, fontSize: 17, fontWeight: '800' },
  form: { gap: spacing.md, paddingBottom: spacing.sm },
  label: { color: colors.textMuted, fontSize: 12, fontWeight: '600' },
  categoryWrap: { flexDirection: 'row', flexWrap: 'wrap', gap: spacing.xs },
  categoryChip: { paddingHorizontal: spacing.sm, paddingVertical: 8, borderRadius: radius.full, borderWidth: 1, borderColor: colors.border },
  categoryChipSelected: { backgroundColor: '#FFF1E5', borderColor: PROFILE_ACCENT },
  categoryText: { color: colors.textMuted, fontSize: 10, fontWeight: '600' },
  categoryTextSelected: { color: '#B95719' },
  input: { minHeight: 44, paddingHorizontal: spacing.md, borderWidth: 1, borderColor: colors.border, borderRadius: radius.md, color: colors.text, fontSize: 13 },
  multiline: { minHeight: 100, paddingTop: spacing.md },
  error: { color: colors.danger, fontSize: 12 },
  modalActions: { flexDirection: 'row', gap: spacing.sm },
  cancelButton: { flex: 1, backgroundColor: '#F3F4F6' },
  submitButton: { flex: 1, backgroundColor: PROFILE_ACCENT },
  pressed: { opacity: 0.75 },
});

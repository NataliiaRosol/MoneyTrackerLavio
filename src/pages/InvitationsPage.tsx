import type { ReactNode } from "react";
import { AccountRolesNote } from "@/features/accounts";
import {
  IncomingInvitationCard,
  SentInvitationsList,
  SentInvitationsTable,
  useIncomingInvitations,
  useSentInvitations,
  type IncomingInvitation,
  type SentInvitation,
} from "@/features/invitations";
import {
  Card,
  ErrorState,
  InfoNote,
  Loader,
  PageHeader,
  Tabs,
  TabsContent,
  TabsList,
  TabsTrigger,
  Text,
} from "@/shared/ui";
import { useTranslation } from "react-i18next";

function InvitationsPage() {
  const { t } = useTranslation();
  // обидва списки вантажимо одразу: лічильники потрібні на вкладках ще до перемикання
  const incoming = useIncomingInvitations();
  const sent = useSentInvitations();

  const incomingCount = incoming.data?.length;
  const sentCount = sent.data?.length;

  return (
    <div>
      <PageHeader
        title={t("invitations.page.title")}
        subtitle={t("invitations.page.subtitle")}
      />

      <Tabs
        defaultValue="incoming"
        className="mx-(--page-gutter) mb-(--page-y) gap-7.5"
      >
        <TabsList className="border-b border-surface">
          <TabsTrigger value="incoming">
            <TabLabel count={incomingCount}>
              {t("invitations.tabs.incoming")}
            </TabLabel>
          </TabsTrigger>
          <TabsTrigger value="sent">
            <TabLabel count={sentCount}>{t("invitations.tabs.sent")}</TabLabel>
          </TabsTrigger>
        </TabsList>

        {/* помилка — лише коли даних немає: невдалий фоновий перезапит лишає попередній список */}
        <TabsContent value="incoming">
          {incoming.data ? (
            <IncomingTab invitations={incoming.data} />
          ) : incoming.error ? (
            <LoadError
              error={incoming.error}
              onRetry={incoming.refetch}
              retrying={incoming.isFetching}
            />
          ) : (
            <Loader />
          )}
        </TabsContent>

        <TabsContent value="sent">
          <SentTab
            invitations={sent.data}
            error={sent.error}
            onRetry={sent.refetch}
            retrying={sent.isFetching}
          />
        </TabsContent>

        {/* спільна для обох вкладок, під їхнім вмістом */}
        <AccountRolesNote />
      </Tabs>
    </div>
  );
}

// «Вхідні · 2»; поки список не завантажився — без числа
function TabLabel({
  children,
  count,
}: {
  children: ReactNode;
  count?: number;
}) {
  return (
    <>
      {children}
      {count !== undefined && ` · ${count}`}
    </>
  );
}

function IncomingTab({ invitations }: { invitations: IncomingInvitation[] }) {
  const { t } = useTranslation();

  if (invitations.length === 0) {
    return (
      <TabMessage
        title={t("invitations.incoming.emptyTitle")}
        description={t("invitations.incoming.emptyDescription")}
      />
    );
  }

  return (
    <div className="flex flex-col gap-5">
      <InfoNote
        title={t("invitations.incoming.newCount", {
          count: invitations.length,
        })}
      >
        {t("invitations.incoming.note")}
      </InfoNote>

      <div className="flex flex-col gap-3">
        {invitations.map((invitation) => (
          <IncomingInvitationCard key={invitation.id} invitation={invitation} />
        ))}
      </div>
    </div>
  );
}

// інфоблок видно одразу, а під ним — як на вхідних: список, помилка (лише без даних) або лоадер
function SentTab({
  invitations,
  error,
  onRetry,
  retrying,
}: {
  invitations: SentInvitation[] | undefined;
  error: Error | null;
  onRetry: () => void;
  retrying: boolean;
}) {
  const { t } = useTranslation();

  return (
    <div className="flex flex-col gap-5">
      <InfoNote title={t("invitations.sent.noteTitle")}>
        {t("invitations.sent.note")}
      </InfoNote>

      {invitations?.length ? (
        <Card className="overflow-hidden p-0">
          <h2 className="border-b border-surface px-(--card-padding) py-4 text-16 font-semibold text-ink">
            {t("invitations.sent.title")}
          </h2>
          {/* таблиця — від md, на телефоні замість неї список */}
          <div className="hidden overflow-x-auto md:block">
            <SentInvitationsTable invitations={invitations} />
          </div>
          <SentInvitationsList
            invitations={invitations}
            className="md:hidden"
          />
        </Card>
      ) : invitations ? (
        <TabMessage
          title={t("invitations.sent.emptyTitle")}
          description={t("invitations.sent.emptyDescription")}
        />
      ) : error ? (
        <LoadError error={error} onRetry={onRetry} retrying={retrying} />
      ) : (
        <Loader />
      )}
    </div>
  );
}

function TabMessage({
  title,
  description,
}: {
  title: ReactNode;
  description: ReactNode;
}) {
  return (
    <Card className="flex flex-col gap-1">
      <Text size="sm" weight="semibold" color="ink">
        {title}
      </Text>
      <Text size="xs" className="text-muted">
        {description}
      </Text>
    </Card>
  );
}

function LoadError({
  error,
  onRetry,
  retrying,
}: {
  error: Error;
  onRetry: () => void;
  retrying: boolean;
}) {
  const { t } = useTranslation();
  return (
    <ErrorState
      title={t("invitations.loadFailed")}
      error={error}
      onRetry={onRetry}
      retrying={retrying}
    />
  );
}

export default InvitationsPage;

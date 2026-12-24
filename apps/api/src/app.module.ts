import { Module } from '@nestjs/common';
import { TerminusModule } from '@nestjs/terminus';
import { PrismaModule } from './prisma/prisma.module';
import { RedisModule } from './redis/redis.module';
import { AuthModule } from './auth/auth.module';
import { UsersModule } from './users/users.module';
import { ConnectionsModule } from './connections/connections.module';
import { PostsModule } from './posts/posts.module';
import { MessagesModule } from './messages/messages.module';
import { NotificationsModule } from './notifications/notifications.module';
import { SearchModule } from './search/search.module';
import { VerificationModule } from './verification/verification.module';
import { AdminModule } from './admin/admin.module';
import { AchievementsModule } from './achievements/achievements.module';
import { VillagesModule } from './villages/villages.module';
import { InstitutionsModule } from './institutions/institutions.module';
import { MentorsModule } from './mentors/mentors.module';
import { GroupsModule } from './groups/groups.module';
import { BooksModule } from './books/books.module';
import { DonationsModule } from './donations/donations.module';
import { JobsModule } from './jobs/jobs.module';
import { EventsModule } from './events/events.module';
import { NewsModule } from './news/news.module';
import { PollsModule } from './polls/polls.module';
import { DirectoryModule } from './directory/directory.module';
import { MarketplaceModule } from './marketplace/marketplace.module';
import { HealthController } from './health.controller';

@Module({
  imports: [PrismaModule, RedisModule, TerminusModule, AuthModule, UsersModule, ConnectionsModule, PostsModule, MessagesModule, NotificationsModule, SearchModule, VerificationModule, AdminModule, AchievementsModule, VillagesModule, InstitutionsModule, MentorsModule, GroupsModule, BooksModule, DonationsModule, JobsModule, EventsModule, NewsModule, PollsModule, DirectoryModule, MarketplaceModule],
  controllers: [HealthController],
})
export class AppModule {}

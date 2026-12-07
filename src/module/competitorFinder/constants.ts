import type { ApiCompetitorFinderResponse } from './types'

export const MOCK_COMPETITOR_FINDER_RESPONSE: ApiCompetitorFinderResponse = {
  targetChannel: {
    channelId: 'UCX6OQ3DkcsbYNE6H8uQQuVA',
    channelName: 'MrBeast',
    channelUrl: 'https://www.youtube.com/channel/UCX6OQ3DkcsbYNE6H8uQQuVA',
    subscribers: 460000000,
    channelThumbnail: '',
    videoCount: 50,
    detectedNiches: ['technology', 'education']
  },
  extractedKeywords: [
    'win',
    'mrbeast',
    'viewstats',
    'people',
    'days',
    'world',
    'survive',
    'dog',
    'fight',
    'keep',
    'fastest',
    'beat',
    'now',
    'time',
    'jet'
  ],
  competitors: [
    {
      channelId: 'UCIPPMRA040LQr5QPyJEbmXA',
      channelName: 'MrBeast Gaming',
      channelUrl: 'https://www.youtube.com/@MrBeastGaming',
      subscribers: 53300000,
      sampleVideo: {
        title: 'Survive This Explosion = Win $1,000,000',
        views: 14263619,
        likes: 319000
      },
      subscriberScore: 6,
      relevanceScore: 18,
      totalScore: 23,
      similarityPercentage: 12,
      commonTopics: ['win', 'mrbeast', 'survive']
    },
    {
      channelId: 'UCv5mo0iXze8aKFjvdp51Fjg',
      channelName: 'Timeworks',
      channelUrl: 'https://www.youtube.com/@Timeworks',
      subscribers: 711000,
      sampleVideo: {
        title: "Trying Every One Of MrBeast's YouTube Tools! // VIEWSTATS PRO!",
        views: 6545,
        likes: 221
      },
      subscriberScore: 0,
      relevanceScore: 15,
      totalScore: 15,
      similarityPercentage: 0,
      commonTopics: ['mrbeast', 'viewstats', 'time', 'one']
    },
    {
      channelId: 'UC4-79UOlP48-QNGgCko5p2g',
      channelName: 'MrBeast 2',
      channelUrl: 'https://www.youtube.com/@MrBeast2',
      subscribers: 55000000,
      sampleVideo: {
        title: 'How I Get Over 100,000,000 Views Per Video',
        views: 6790304,
        likes: 338000
      },
      subscriberScore: 6,
      relevanceScore: 6,
      totalScore: 12,
      similarityPercentage: 12,
      commonTopics: ['mrbeast']
    },
    {
      channelId: 'UCOmLW9wg-jIqQVzKZBjQcug',
      channelName: 'BilgiLAB',
      channelUrl: 'https://www.youtube.com/@burasibilgilab',
      subscribers: 1390,
      sampleVideo: {
        title: "How To Use MrBeast's Viewstats PRO for FREE! (In 2 Mınutes)",
        views: 1641,
        likes: 29
      },
      subscriberScore: 0,
      relevanceScore: 12,
      totalScore: 12,
      similarityPercentage: 0,
      commonTopics: ['mrbeast', 'viewstats']
    },
    {
      channelId: 'UCR_J_SntqJh5eXw66d5hJxA',
      channelName: 'Matthew Beem',
      channelUrl: 'https://www.youtube.com/@MatthewBeem',
      subscribers: 7800000,
      sampleVideo: {
        title: "I Transformed MrBeast's House!",
        views: 20530270,
        likes: 179000
      },
      subscriberScore: 1,
      relevanceScore: 6,
      totalScore: 7,
      similarityPercentage: 2,
      commonTopics: ['mrbeast']
    }
  ],
  insights: [
    'Top match: "MrBeast Gaming" (53,300,000 subscribers) with moderate content relevance.',
    'Average competitor: 23,362,478 subscribers. Your channel: 460,000,000. Your channel is larger than most competitors.',
    'Key content themes: win, mrbeast, viewstats, people, days. Focus on these topics for better discoverability.'
  ]
}

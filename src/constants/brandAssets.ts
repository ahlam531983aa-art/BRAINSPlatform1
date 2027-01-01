import banner from '@/assets/brains-official-banner.png';
import award from '@/assets/brains-official-award.png';
import network from '@/assets/brains-research-network.jpeg';
import books from '@/assets/brains-scientific-publications.jpeg';
import lab from '@/assets/brains-scientific-lab.jpeg';
import exhibition from '@/assets/brains-events-exhibition.jpeg';
import youngBanner from '@/assets/young-banner-attached.png';
import publicationsBanner from '@/assets/publications-attached.png';
export const BRAND_ASSET_REVISION = '2026-11-11';
// Supplied assets are bundled with the deployment; owner changes are persisted in cms_settings.
export const BUNDLED_BRAND_ASSETS:Record<string,string>={hero_image:banner,award_image:award,journey_exhibition_image:exhibition,journey_workshop_image:lab,journey_seminar_image:network,publications_book_image:books,publications_research_image:lab,publications_report_image:publicationsBanner,young_banner_image:youngBanner};
export const BRAND_ASSETS:Record<string,string>={
 hero_image:'https://cdn-ai.onspace.ai/onspace/files/ZGCrZZapy4iSpQoh3gYnM2/pasted-image-1794374290056-1.png',
 award_image:'https://cdn-ai.onspace.ai/onspace/files/fzgZQY6YW5ErLneStEByZ9/pasted-image-1794374257816-0.png',
 journey_exhibition_image:'https://cdn-ai.onspace.ai/onspace/files/nC6FEVVESxN6HuXbrrfLst/pasted-image-1794374365626-5.jpeg',
 journey_workshop_image:'https://cdn-ai.onspace.ai/onspace/files/72DLFwMqmasiT8rtnLmvq5/pasted-image-1794374364660-4.jpeg',
 journey_seminar_image:'https://cdn-ai.onspace.ai/onspace/files/NYueistNoNPUX5XxJSwbNs/pasted-image-1794374362793-2.jpeg',
 publications_book_image:'https://cdn-ai.onspace.ai/onspace/files/QPn4yYoAsjuCV9XxbeJHJU/pasted-image-1794374363844-3.jpeg',
 publications_research_image:'https://cdn-ai.onspace.ai/onspace/files/72DLFwMqmasiT8rtnLmvq5/pasted-image-1794374364660-4.jpeg',
 publications_report_image:publicationsBanner,
 young_banner_image:youngBanner,
};

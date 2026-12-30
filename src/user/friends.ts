import { defineFriendsConfig } from '@/data/friends.types';
export default defineFriendsConfig({
    // 自己的友链交换名片（siteName / url / avatar 已自动同步，改简介即可）
    exchange: {
        description: 'watching for file changes...',
        descriptionEn: 'watching for file changes...',
    },
    // 友链列表（填了会替换模板的 6 条示例；暂时没有朋友链接可先设为 []）
    // links: [
    //     {
    //         name: 'Material Design 3,
    //         url: 'https://m3.material.io/',
    //         description: '一句话简介',
    //         group: 'engineering', // 'design' | 'engineering' | 'community'
    //         avatar: 'https://example.com/avatar.png', // 可选，缺省自动生成首字母徽章
    //         tags: ['Material'],
    //     },
    // ],
    links: [
        {
            name: 'sadpotato',
            url: 'https://blog.sadpotato.de5.net',
            description: 'to be continued...',
            descriptionEn: 'to be continued...',
            group: 'friends',
            avatar: '/avatars/sadpotato.jpg',
            tags: ['Blog'],
            tone: 'primary',
        },
    ]
});
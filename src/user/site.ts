import { defineSiteConfig } from '@/data/site.types';

/**
 * 实例专属站点配置覆盖（模板同步时不会覆盖此文件）。
 * 仅填写需要偏离模板默认值的字段，未填写项自动继承 `src/data/site.ts` 中的默认配置。
 * 站点根域名请在根目录 `site.config.json` 中修改。
 */
export default defineSiteConfig({
    title: 'Radiqal',
    subtitle: 'Radiqal\'s Blog',
    description: 'watching for file changes...',
    favicon: 'https://avatars.githubusercontent.com/u/79498706?v=4',

    homeMode: 'custom',
    defaultTheme: 'indigo',
    //defaultHomeLayout: 'personal',
    showHomeLayoutSwitcher: false,
    homeBlocks: [
        { type: 'featured-post', title: '置顶推荐' },
        { type: 'topics-card', variant: 'bento', limit: 12 },
    ],

    socials: [
        { label: 'GitHub', href: 'https://github.com/Radiqalo', icon: 'github' },
        { label: 'Bilibili', href: 'https://space.bilibili.com/238667313', icon: 'bilibili' },
        //{ label: 'X', href: 'https://x.com/你的用户名', icon: 'x' },
        { label: 'Email', href: 'mailto:radiqal@qq.com', icon: 'mail' },
        { label: 'RSS', href: '/rss.xml', icon: 'rss' },
    ],

    brand: {
        mark: 'R',
        footerMark: 'R',
        //logoSrc: '/user/logo.svg',
        shape: 'scallop',
        footerShape: 'scallop',

    },

    banner: {
        // src: '/user/banner.webp',
        alt: '首页头图',
        eyebrow: 'RADIQAL / BLOG',
        title: 'Radiqal',
    },
    footer: {
        copyright: '© 2026 Radiqal',
        //poweredBy: false,
        showRss: true,
    },


    author: {
        name: 'Radiqal',
        role: '',
        bio: 'An AI major student in USTB',
        location: 'Beijing, China',
        avatarSrc: 'https://avatars.githubusercontent.com/u/79498706?v=4',
    },

    giscus: {
        enabled: true,
        repo: 'Radiqalo/Radiqalo.github.io',
        repoId: 'R_kgDOVvSw5A',
        category: 'Announcements',
        categoryId: 'DIC_kwDOVvSw5M4DMQcz',
    },

    about: {
        kicker: 'About Me',
        title: '关于',
        description: '',
        showAuthorCard: true,
        introCard: {
            enabled: true,
            title: '关于',
            paragraphs: [
                '基于 Material 3 Expressive 设计',
                '大部分代码由 Gemini 协助实现',
            ],
            actions: [
                { label: '阅读文章', href: '/blog', variant: 'filled', icon: 'article' },
                { label: 'GitHub', href: 'https://github.com/Radiqalo', variant: 'outlined', icon: 'github' },
            ], // 设为 [] 可隐藏按钮栏
        },
        stackCard: {
            enabled: false,
            title: '技术栈与方向',
            chips: ['Python', 'PyTorch', 'TypeScript', 'Astro'],
            highlights: [
                ''
            ],
        },
        showDesignShowcase: false, // 是否显示底部 M3 Expressive 设计展板
        showComments: false,       // 是否在底部挂载 Giscus 评论区
    },
});

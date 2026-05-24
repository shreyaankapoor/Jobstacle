import Link from 'next/link'

const members = [
    {
        name: 'Cyrus Knopf',
        role: 'Software Engineer',
        avatar: 'https://alt.tailus.io/images/team/member-one.webp',
        link: '#',
    },
    {
        name: 'Ioan Gwenter',
        role: 'Software Engineer',
        avatar: 'https://alt.tailus.io/images/team/member-two.webp',
        link: '#',
    },
    {
        name: 'Noah Pham',
        role: 'Software Engineer',
        avatar: '/images/noah.JPG',
        link: '#',
    },
    {
        name: 'Joshua Alliet',
        role: 'Software Engineer',
        avatar: 'https://cdn.discordapp.com/attachments/1356394570329362625/1358315962054607080/94D131A9-C60E-4409-98D7-083E7B6DEE6F_1_102_a.jpeg?ex=67f365d1&is=67f21451&hm=5339290665a79d8a2b4a0062b5d5f83cb05041580abe385a7a936afb473cf7f9&',
        link: '#',
    },
]

export default function TeamSection() {
    return (
        <section className="py-20 md:py-32 bg-muted/20">
            <div className="mx-auto max-w-5xl px-6">
                <div className="text-center mb-16">
                    <h2 className="text-3xl md:text-4xl font-bold tracking-tight text-foreground">
                        Meet the <span className="gradient-text">Team</span>
                    </h2>
                    <p className="mt-4 text-lg text-muted-foreground max-w-xl mx-auto">
                        A team of student developers building innovative solutions to make learning to code more accessible.
                    </p>
                </div>

                <div className="grid gap-6 sm:grid-cols-2 lg:grid-cols-4">
                    {members.map((member, index) => (
                        <div key={index} className="group relative">
                            <div className="overflow-hidden rounded-2xl border border-border/60 bg-background hover:shadow-lg transition-all duration-300 hover:border-indigo-200">
                                <div className="aspect-[3/4] overflow-hidden">
                                    <img 
                                        className="h-full w-full object-cover object-top transition-transform duration-500 group-hover:scale-105" 
                                        src={member.avatar} 
                                        alt={member.name} 
                                        width="826" 
                                        height="1239" 
                                    />
                                </div>
                                <div className="p-4">
                                    <div className="flex items-center justify-between">
                                        <div>
                                            <h3 className="text-sm font-semibold text-foreground">{member.name}</h3>
                                            <p className="text-xs text-muted-foreground mt-0.5">{member.role}</p>
                                        </div>
                                        <Link 
                                            href={member.link} 
                                            className="text-xs text-indigo-600 hover:text-indigo-700 font-medium opacity-0 group-hover:opacity-100 transition-opacity"
                                        >
                                            Link &rarr;
                                        </Link>
                                    </div>
                                </div>
                            </div>
                        </div>
                    ))}
                </div>
            </div>
        </section>
    )
}

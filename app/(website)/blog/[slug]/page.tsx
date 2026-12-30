import type { Metadata } from "next";
import Image from "next/image";
import Link from "next/link";
import { notFound } from "next/navigation";
import { findPost, getPosts, headingId, longDate, readingMinutes } from "@/lib/blog";
import { convertDBProduct } from "@/lib/product-conversion";
import { productsForKeptPage, rulesForKeptPage } from "@/lib/refresh-pages";
import { SHOP } from "@/lib/shop-facts";
import { enquiryLink } from "@/lib/shop-rules";
import { PostBody, RichText } from "@/components/blog/post-body";
import { DraftLabel, PostCard } from "@/components/blog/post-card";
import { RecipeCard, recipeData } from "@/components/blog/recipe-card";
import { JsonLd } from "@/components/site/json-ld";
import { Breadcrumbs, Container } from "@/components/site/section";

interface Props {
  params: Promise<{ slug: string }>;
}

/** What waits for its day is built when somebody asks for it. Before that day the answer is "not found", kept for an hour at most. */
export const generateStaticParams = () => getPosts().map(({ slug }) => ({ slug }));

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const post = findPost((await params).slug);
  if (!post) return { title: "Article not found" };
  const url = `${SHOP.url}/blog/${post.slug}`;
  return {
    title: post.title,
    description: post.description,
    alternates: { canonical: url },
    openGraph: {
      type: "article",
      url,
      title: post.title,
      description: post.description,
      publishedTime: post.published,
      modifiedTime: post.updated,
      images: [{ url: post.picture.src, alt: post.picture.alt }],
    },
  };
}

export default async function BlogPostPage({ params }: Props) {
  const post = findPost((await params).slug);
  if (!post) notFound();

  const url = `${SHOP.url}/blog/${post.slug}`;
  const products = (await productsForKeptPage({ limit: 100 })).map(convertDBProduct);
  const rules = await rulesForKeptPage();
  const headings = post.body.flatMap((block) => (block.type === "h2" ? [block.text] : []));
  const related = post.related.flatMap((slug) => findPost(slug) ?? []);

  const shop = { "@type": "Organization", "@id": `${SHOP.url}/#shop`, name: SHOP.name, url: `${SHOP.url}/why-us`, logo: `${SHOP.url}/logo.png` };
  const schema = [
    {
      "@context": "https://schema.org",
      "@type": "BlogPosting",
      headline: post.title,
      description: post.description,
      // The short answer at the top of the page.
      abstract: post.answer,
      image: `${SHOP.url}${post.picture.src}`,
      datePublished: post.published,
      dateModified: post.updated,
      author: shop,
      publisher: shop,
      mainEntityOfPage: url,
      articleSection: post.topic,
      citation: post.sources.map((source) => source.url),
      inLanguage: "en-IN",
    },
    ...(post.recipe ? [recipeData(post)] : []),
  ];

  return (
    <>
      <JsonLd data={schema} />
      <article className="pb-12 pt-5 sm:pb-16 sm:pt-8">
        <Container className="max-w-[48rem] lg:max-w-[48rem]">
          <Breadcrumbs titleFollows trail={[{ href: "/blog", label: "Blog" }, { href: `/blog#${headingId(post.topic)}`, label: post.topic }, { label: post.title }]} />
          <DraftLabel post={post} className="mt-4 inline-block" />
          <h1 className="mt-4 font-heading text-[2.125rem] leading-[1.15] text-walnut sm:text-5xl">{post.title}</h1>
          <p className="mt-4 text-sm text-muted-foreground">
            By {SHOP.name} · <time dateTime={post.updated}>{post.updated === post.published ? longDate(post.published) : `Updated ${longDate(post.updated)}`}</time> · {readingMinutes(post)} min
          </p>

          <div className="mt-6 border-l-4 border-terracotta bg-sand py-4 pl-4 pr-4 sm:pl-6">
            <h2 className="sr-only">Short answer</h2>
            <p className="text-lg leading-relaxed text-walnut sm:text-xl sm:leading-relaxed"><RichText text={post.answer} products={products} /></p>
          </div>

          <Image
            src={post.picture.src}
            alt={post.picture.alt}
            width={1200}
            height={800}
            preload
            sizes="(max-width: 767px) 100vw, 720px"
            className="mt-6 aspect-[3/2] w-full rounded-xl object-cover"
          />

          {headings.length > 2 && (
            <nav aria-label="In this article" className="mt-6 border-b border-border pb-5">
              <p className="font-semibold text-walnut">In this article</p>
              <ol className="mt-1">
                {headings.map((heading) => (
                  <li key={heading}><Link href={`#${headingId(heading)}`} className="inline-flex min-h-9 items-center text-base text-terracotta underline-offset-4 hover:underline">{heading}</Link></li>
                ))}
              </ol>
            </nav>
          )}

          {post.recipe && <RecipeCard recipe={post.recipe} />}
          <div className="mt-6"><PostBody blocks={post.body} products={products} /></div>

          {post.questions && post.questions.length > 0 && (
            <section aria-labelledby="more-questions" className="mt-10">
              <h2 id="more-questions" className="font-heading text-[1.625rem] leading-tight text-walnut sm:text-3xl">More questions</h2>
              <dl className="mt-4 divide-y divide-border border-y border-border">
                {post.questions.map(({ question, answer }) => (
                  <div key={question} className="py-4">
                    <dt className="text-lg font-semibold text-walnut">{question}</dt>
                    <dd className="mt-1 text-base leading-relaxed text-[#4A3A26] sm:text-lg"><RichText text={answer} products={products} /></dd>
                  </div>
                ))}
              </dl>
            </section>
          )}

          {post.sources.length > 0 && (
            <section aria-labelledby="sources" className="mt-10">
              <h2 id="sources" className="font-sans text-lg font-semibold text-walnut">Sources</h2>
              <ol className="mt-2 list-decimal space-y-2 pl-5 text-base text-muted-foreground">
                {post.sources.map((source) => (
                  <li key={source.url} className="break-words">
                    <a href={source.url} target="_blank" rel="noopener" className="text-terracotta underline underline-offset-4">{source.title}</a>, {source.publisher}. Read {longDate(source.read)}.
                  </li>
                ))}
              </ol>
            </section>
          )}
          <p className="mt-8 rounded-xl bg-sand p-4 text-base leading-relaxed text-muted-foreground">
            We sell some of the foods named here. This article was drafted with the help of AI and checked against the sources above. Found a mistake?{" "}
            <a href={enquiryLink(rules, `Article: ${post.title}`, "")} className="font-medium text-terracotta underline underline-offset-4">Tell us</a>.
          </p>
        </Container>
      </article>

      {related.length > 0 && (
        <Container className="border-t border-border py-10 sm:py-14">
          <h2 className="mb-6 font-heading text-[1.75rem] text-walnut sm:text-3xl">Read next</h2>
          <ul className="grid gap-x-6 gap-y-10 sm:grid-cols-2 lg:grid-cols-3">
            {related.slice(0, 3).map((other) => <li key={other.slug}><PostCard post={other} /></li>)}
          </ul>
        </Container>
      )}
    </>
  );
}

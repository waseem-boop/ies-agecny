"use client";

import Image from "next/image";
import { siteConfig } from "@/data/siteConfig";

export default function HomeSection7() {
  const content = siteConfig.sections.homeSection7;

  return (
    <div className="w-layout-blockcontainer rt-container-v1 w-container">
      <div className="w-layout-vflex rt-grid-wrap-7 rt-margin-auto rt-text-center rt-flex-center-center">
        <div className="rt-sub-text">{content.eyebrow}</div>
        <div className="rt-overflow-hidden">
          <h2 data-value-blur="">
            {content.heading}
            <span className="rt-highilight-text">{content.digital}</span>
          </h2>
        </div>
        <div className="rt-grid-wrap-4 rt-overflow-hidden">
          <p {...{ text: "apear" }} className="rt-bottom-no-gap">
            {content.description}
          </p>
        </div>
      </div>
      <div className="w-layout-grid rt-4-column-card-grid rt-wrap-top-gap-v1 home-blog-grid">
        {content.articles.map(({ title, date, image }) => (
          <article key={image} data-scroll="fade-up" className="rt-blog-v1-wrap">
            <Image
              alt=""
              src={image}
              width={720}
              height={900}
              unoptimized
              className="rt-full-width rt-radius-v2 home-blog-cover"
            />
            <div className="w-layout-vflex rt-blog-v1-title-wrap">
              <div className="rt-sub-text rt-blog-v1-subtext">{date}</div>
              <h3 className="rt-text-style-h6 rt-blog-v1-image-v1-title rt-no-gap">
                {title}
              </h3>
            </div>
          </article>
        ))}
      </div>
    </div>
  );
}

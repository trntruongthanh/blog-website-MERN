import axios from "axios";
import { useEffect, useState } from "react";
import { data, useParams } from "react-router-dom";

import { BlogListSkeleton } from "../components/skeleton.component";
import ErrorMessage from "../components/error-message.component";
import AnimationWrapper from "../common/page-animation";

import InPageNavigation from "../components/inpage-navigation.component";
import NoDataMessage from "../components/nodata.component";
import BlogPostCard from "../components/blog/blog-post.component";
import filterPaginationData from "../common/filter-pagination-data";
import LoadMoreDataBtn from "../components/load-more.component";

import UserCardWrapper from "../components/usercard-wrapper.component";
import { UserIcon } from "../Icons";

const SearchPage = () => {
  let { query } = useParams();

  let [blogs, setBlogs] = useState(null);

  let [users, setUsers] = useState(null);

  const [loadError, setLoadError] = useState(false);

  let route = [`Search Results from "${query}"`, "Accounts Matched"];

  // ====================================================================================

  const searchBlogs = async ({ page = 1, create_new_arr = false }) => {
    try {
      const { data } = await axios.post(
        import.meta.env.VITE_SERVER_DOMAIN + "/search-blogs",
        { query, page }
      );

      let formattedData = await filterPaginationData({
        state: blogs,
        data: data.blogs,
        page,
        countRoute: "/search-blogs-count",
        data_to_send: { query },
        create_new_arr,
      });

      if (!formattedData) {
        throw new Error("Failed to format pagination data");
      }

      // console.log(formattedData);

      setBlogs(formattedData);
    } catch (error) {
      console.error("Error fetching search blogs:", error);
      setLoadError(true);
    }
  };

  //==================================================================================

  const fetchUsers = async () => {
    try {
      // console.log("Query gửi đi:", query);

      const {
        data: { users },
      } = await axios.post(
        import.meta.env.VITE_SERVER_DOMAIN + "/search-users",
        { query }
      );

      setUsers(users);
    } catch (error) {
      console.error("Error fetching users:", error);
      setUsers([]);
    }
  };

  const loadPage = () => {
    if (!query) return;

    resetState();

    searchBlogs({ page: 1, create_new_arr: true });
    fetchUsers();
  };

  useEffect(() => {
    loadPage();
  }, [query]);

  const resetState = () => {
    setBlogs(null);
    setUsers(null);
    setLoadError(false);
  };

  //==========================================================================================

  // const UserCardWrapper = () => {
  //   return (
  //     <>
  //       {users === null ? (
  //         <Loader />
  //       ) : users.length ? (
  //         users.map((user, index) => {
  //           return (
  //             <h1 key={index}>
  //               <UserCard data={user} />
  //             </h1>
  //           );
  //         })
  //       ) : (
  //         <NoDataMessage message="No user found" />
  //       )}
  //     </>
  //   );
  // };

  //==========================================================================================

  return (
    <section className="h-cover flex justify-center gap-10">
      <div className="w-full min-w-0">
        <InPageNavigation routes={route} defaultHidden={["Accounts Matched"]}>
          <>
            {blogs === null ? (
              loadError ? <ErrorMessage onRetry={loadPage} /> : <BlogListSkeleton />
            ) : blogs.results.length ? (
              <div className="blog-grid">
                {blogs.results.map((blog, index) => {
                  return (
                    <AnimationWrapper
                      transition={{ duration: 0.3, delay: Math.min(index * 0.05, 0.3) }}
                      key={index}
                    >
                      <BlogPostCard data={blog} />
                    </AnimationWrapper>
                  );
                })}
              </div>
            ) : (
              <NoDataMessage message="No matching blogs" />
            )}

            <LoadMoreDataBtn state={blogs} fetchDataFunc={searchBlogs} />
          </>

          <UserCardWrapper data={users} />
        </InPageNavigation>
      </div>

      <div className="w-[280px] lg:w-[340px] shrink-0 pt-3 max-md:hidden">
        <h1 className="font-semibold text-xl mb-6 flex gap-2">
          User related to search <UserIcon />{" "}
        </h1>
        <UserCardWrapper data={users} />
      </div>
      
    </section>
  );
};

export default SearchPage;

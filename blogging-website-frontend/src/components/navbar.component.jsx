import clsx from "clsx";
import { useContext, useEffect, useState } from "react";
import { Link, Outlet } from "react-router-dom";

import { UserContext } from "../App";
import { useTheme } from "@/hooks/useTheme";

import Logo, { SITE_NAME } from "./logo.component";
import { BellIcon, FileEditIcon, MoonIconBold, MoonIconRegular } from "../Icons";

import Button from "./button";
import SearchBox from "./search-box.component";
import UserNavigationPanel from "./user-navigation.component";
import axios from "axios";

const Navbar = () => {
  const [userNavPanel, setUserNavPanel] = useState(false);

  const {
    userAuth,
    setUserAuth,
    userAuth: { access_token, isAdmin, profile_img },
  } = useContext(UserContext);

  const { theme, setTheme } = useTheme();

  const new_notification_available = userAuth?.new_notification_available;

  //===========================================================================================

  useEffect(() => {
    if (!access_token) return;

    let cancelled = false;

    (async () => {
      try {
        const { data } = await axios.get(import.meta.env.VITE_SERVER_DOMAIN + "/new-notification", {
          headers: {
            Authorization: `Bearer ${access_token}`,
          },
        });

        if (cancelled) return;

        setUserAuth((prev) => ({
          ...prev,
          new_notification_available: !!data?.new_notification_available,
        }));
      } catch (error) {
        console.log(error);
      }
    })();

    return () => {
      cancelled = true;
    };
  }, [access_token]);

  const handleUserNavPanel = () => {
    setUserNavPanel((current) => !current);
  };

  // setTimeout giúp đảm bảo người dùng có thể click vào mục trong menu trước khi nó bị ẩn đi.
  const handleBlur = () => {
    setTimeout(() => {
      setUserNavPanel(false);
    }, 200);
  };

  //=========================================================================================================

  const handleChangeTheme = () => {
    const newTheme = theme === "light" ? "dark" : "light";

    setTheme(newTheme);
  };

  //=========================================================================================================

  return (
    <>
      <nav className="navbar z-50">
        {/*LOGO*/}
        <Link to="/" className="flex-none" aria-label={`${SITE_NAME}, home`}>
          <Logo />
        </Link>

        <SearchBox />

        <div className="flex items-center gap-3 md:gap-6 md:ml-auto max-md:-ml-3">
          {isAdmin && (
            <Link to="/editor" className="hidden md:flex gap-2 link">
              {/* <i className="fi fi-rr-file-edit"></i> */}
              <FileEditIcon />
              <p>Write</p>
            </Link>
          )}

          {theme === "light" ? (
            <Button
              onClick={handleChangeTheme}
              aria-label="Toggle dark mode"
              className={clsx(
                "w-12 h-12 rounded-full flex items-center justify-center bg-grey relative",
                theme === "dark" && "hover:bg-lavender"
              )}
            >
              <MoonIconRegular className="text-dark-grey text-xl" />
            </Button>
          ) : (
            <Button
              onClick={handleChangeTheme}
              aria-label="Toggle dark mode"
              className={clsx(
                "w-12 h-12 rounded-full flex items-center justify-center bg-grey relative",
                theme === "dark" && "hover:bg-lavender"
              )}
            >
              <MoonIconBold className="text-dark-grey text-xl" />
            </Button>
          )}

          {access_token ? (
            <>
              <Link to="/dashboard/notifications">
                <Button
                  className={
                    "w-12 h-12 rounded-full flex items-center justify-center bg-grey relative hover:bg-lavender text-dark-grey " +
                    (theme === "dark" && "hover:bg-lavender")
                  }
                >
                  <BellIcon className="text-xl block mt-1" />

                  {new_notification_available && (
                    <span className="bg-accent w-3 h-3 rounded-full absolute z-10 top-3 right-3"></span>
                  )}
                </Button>
              </Link>

              <div onClick={handleUserNavPanel} onBlur={handleBlur} className="relative">
                <button className="w-12 h-12 mt-1">
                  <img src={profile_img} alt="Account menu" className="w-full h-full object-cover rounded-full" />
                </button>

                {userNavPanel && <UserNavigationPanel />}
              </div>
            </>
          ) : (
            <>
              <Link className="btn-primary py-2" to="/signin">
                Sign In
              </Link>

              <Link className="btn-light py-2 hidden md:block" to="/signup">
                Sign up
              </Link>
            </>
          )}
        </div>
      </nav>

      <Outlet />
    </>
  );
};

export default Navbar;

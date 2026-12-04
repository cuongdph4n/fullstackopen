import { useState } from "react";

const Blog = ({ blog, onLike, onDelete, canDelete }) => {
  const [detailsVisible, setDetailsVisible] = useState(false);

  const blogStyle = {
    paddingTop: 10,
    paddingLeft: 2,
    border: "solid",
    borderWidth: 1,
    marginBottom: 5,
  };

  return (
    <div style={blogStyle}>
      <div>
        <div>
          <span>{blog.title}</span>{" "}
          <button
            type="button"
            onClick={() =>
              setDetailsVisible((currentVisible) => !currentVisible)
            }
          >
            {detailsVisible ? "hide" : "view"}
          </button>
        </div>
        {detailsVisible && (
          <>
            <div>
              <span>{blog.url}</span>
            </div>
            <div>
              <span>likes {blog.likes}</span>
              <button type="button" onClick={() => onLike(blog)}>
                like
              </button>
            </div>
            <div>
              <span>{blog.author}</span>
            </div>
            {canDelete && (
              <button type="button" onClick={() => onDelete(blog)}>
                remove
              </button>
            )}
          </>
        )}
      </div>
    </div>
  );
};

export default Blog;

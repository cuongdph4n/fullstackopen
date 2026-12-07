import { useParams } from "react-router-dom";

const BlogView = ({ blogs, user, onLike, onDelete, canLike = true }) => {
  const { id } = useParams();
  const blog = blogs.find((currentBlog) => currentBlog.id === id);

  if (!blog) {
    return <p>Blog not found</p>;
  }

  const canDelete = blog.user?.username === user.username;

  return (
    <div>
      <h3>
        {blog.title} by {blog.author}
      </h3>
      <a href={blog.url}>{blog.url}</a>
      <p>
        <span>likes {blog.likes ?? 0}</span>
        {canLike && (
          <>
            {" "}
            <button type="button" onClick={() => onLike(blog)}>
              like
            </button>
          </>
        )}
      </p>
      <span>Added by {blog.user?.name ?? blog.user?.username}</span>
      {canDelete && (
        <button type="button" onClick={() => onDelete(blog)}>
          remove
        </button>
      )}
    </div>
  );
};

export default BlogView;

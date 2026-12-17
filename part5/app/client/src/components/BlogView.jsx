import {
  Box,
  Button,
  Card,
  CardActions,
  CardContent,
  Link,
  Typography,
} from "@mui/material";
import { useParams } from "react-router-dom";

const BlogView = ({ blogs, user, onLike, onDelete, canLike = true }) => {
  const { id } = useParams();
  const blog = blogs.find((currentBlog) => currentBlog.id === id);

  if (!blog) {
    return <p>Blog not found</p>;
  }

  const canDelete = blog.user?.username === user.username;

  return (
    <Card sx={{ mt: 2 }}>
      <CardContent sx={{ p: 2 }}>
        <Box sx={{ display: "flex", flexDirection: "column", gap: 1 }}>
          <Typography variant="h5">{blog.title}</Typography>
          <Typography variant="subtitle1" sx={{ color: "text.secondary" }}>
            by {blog.author}
          </Typography>
          <Link href={blog.url}>{blog.url}</Link>
          <Typography variant="subtitle2" sx={{ color: "text.secondary" }}>
            Added by {blog.user?.name}
          </Typography>
          <CardActions sx={{ p: 0, gap: 0.5 }}>
            <Typography variant="body1">{blog.likes ?? 0} likes</Typography>
            {canLike && (
              <Button variant="outlined" onClick={() => onLike(blog)}>
                like
              </Button>
            )}
            {canDelete && (
              <Button
                color="error"
                variant="outlined"
                onClick={() => onDelete(blog)}
              >
                remove
              </Button>
            )}
          </CardActions>
        </Box>
      </CardContent>
    </Card>
  );
};

export default BlogView;
